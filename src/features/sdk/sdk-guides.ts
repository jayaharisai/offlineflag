/**
 * The setup guides shown on the SDK & Integration page. Offlineflag has no published client
 * libraries yet, so every guide uses the HTTP API (`GET /api/sdk/v1/flags`) with a short helper
 * written in that language. All helpers decide a flag the same way:
 *   1. the flag or the environment is off -> false
 *   2. the first rule that matches the user decides the value
 *   3. otherwise the user is in when their bucket is below the rollout percentage, where the
 *      bucket is the first 4 bytes (big-endian) of SHA-256("<flagKey>:<userId>") modulo 100.
 * Keep the bucket rule identical in every language, or one user could get different answers.
 */
export type SdkCategory = "server" | "web" | "mobile";

export type SnippetContext = {
  /** The address of this Offlineflag, for example https://flags.example.com. */
  baseUrl: string;
  /** The key of the environment the code should read, for example "production". */
  environmentKey: string;
};

export type SdkGuide = {
  id: string;
  name: string;
  category: SdkCategory;
  /** One or two letters shown in the card's badge. */
  initials: string;
  /** Badge background. */
  color: string;
  /** What to install, and the command when there is one. */
  install: { text: string; command?: string };
  /** The label above the code, usually the file name. */
  fileLabel: string;
  code: (context: SnippetContext) => string;
  /** An extra sentence under the code, when the stack needs one. */
  note?: string;
};

export const sdkCategories: { id: "all" | SdkCategory; label: string }[] = [
  { id: "all", label: "All SDKs" },
  { id: "web", label: "Web and frontend" },
  { id: "mobile", label: "Mobile" },
  { id: "server", label: "Backend and server" },
];

const clientNote =
  "Browsers and apps must never hold an access key. Add a small endpoint on your own server, using one of the backend guides, that returns the answer for the signed-in user (for example { \"checkout\": true }), and call that instead.";

export const sdkGuides: SdkGuide[] = [
  {
    id: "node",
    name: "Node.js (Server)",
    category: "server",
    initials: "JS",
    color: "#FEF3C7",
    install: { text: "Nothing to install. Node.js 18 or newer has fetch and crypto built in." },
    fileLabel: "flags.js",
    code: ({ baseUrl, environmentKey }) => `import { createHash } from "node:crypto";

const BASE_URL = "${baseUrl}";
const ACCESS_KEY = process.env.OFFLINEFLAG_ACCESS_KEY; // keep the key out of your code
const ENVIRONMENT = "${environmentKey}";

export async function loadFlags() {
  const response = await fetch(\`\${BASE_URL}/api/sdk/v1/flags\`, {
    headers: { Authorization: \`Bearer \${ACCESS_KEY}\` },
  });
  if (!response.ok) throw new Error(\`Offlineflag answered \${response.status}\`);
  const { flags } = await response.json();
  return Object.fromEntries(flags.map((flag) => [flag.key, flag]));
}

const bucket = (flagKey, userId) =>
  createHash("sha256").update(\`\${flagKey}:\${userId}\`).digest().readUInt32BE(0) % 100;

function matches(rule, user) {
  const actual = String(user[rule.attribute] ?? "");
  const [first] = rule.values;
  switch (rule.operator) {
    case "equals": return actual === first;
    case "not_equals": return actual !== first;
    case "contains": return actual.includes(first);
    case "starts_with": return actual.startsWith(first);
    case "ends_with": return actual.endsWith(first);
    case "one_of": return rule.values.includes(actual);
    case "not_one_of": return !rule.values.includes(actual);
    default: return false;
  }
}

// Decides a true/false flag for one user, for example { id: "u_1842", country: "IN" }.
export function isOn(flags, flagKey, user) {
  const flag = flags[flagKey];
  const state = flag?.environments[ENVIRONMENT];
  if (!flag?.enabled || !state?.enabled) return false;
  const rule = state.rules.find((candidate) => matches(candidate, user));
  if (rule) return rule.serve === "true";
  return bucket(flagKey, user.id) < state.percentage;
}

// const flags = await loadFlags();           // load once, then refresh every minute or so
// if (isOn(flags, "new-checkout", user)) { /* show the new checkout */ }`,
  },
  {
    id: "python",
    name: "Python",
    category: "server",
    initials: "Py",
    color: "#DBEAFE",
    install: { text: "Install the requests library.", command: "pip install requests" },
    fileLabel: "flags.py",
    code: ({ baseUrl, environmentKey }) => `import hashlib
import os

import requests

BASE_URL = "${baseUrl}"
ACCESS_KEY = os.environ["OFFLINEFLAG_ACCESS_KEY"]  # keep the key out of your code
ENVIRONMENT = "${environmentKey}"


def load_flags():
    response = requests.get(
        f"{BASE_URL}/api/sdk/v1/flags",
        headers={"Authorization": f"Bearer {ACCESS_KEY}"},
        timeout=5,
    )
    response.raise_for_status()
    return {flag["key"]: flag for flag in response.json()["flags"]}


def bucket(flag_key, user_id):
    digest = hashlib.sha256(f"{flag_key}:{user_id}".encode()).digest()
    return int.from_bytes(digest[:4], "big") % 100


def matches(rule, user):
    actual = str(user.get(rule["attribute"], ""))
    values = rule["values"]
    return {
        "equals": actual == values[0],
        "not_equals": actual != values[0],
        "contains": values[0] in actual,
        "starts_with": actual.startswith(values[0]),
        "ends_with": actual.endswith(values[0]),
        "one_of": actual in values,
        "not_one_of": actual not in values,
    }.get(rule["operator"], False)


def is_on(flags, flag_key, user):
    """Decides a true/false flag for one user, for example {"id": "u_1842", "country": "IN"}."""
    flag = flags.get(flag_key)
    state = flag["environments"].get(ENVIRONMENT) if flag else None
    if not flag or not flag["enabled"] or not state or not state["enabled"]:
        return False
    for rule in state["rules"]:
        if matches(rule, user):
            return rule["serve"] == "true"
    return bucket(flag_key, user["id"]) < state["percentage"]


# flags = load_flags()   # load once, then refresh every minute or so
# if is_on(flags, "new-checkout", user): ...`,
  },
  {
    id: "go",
    name: "Go",
    category: "server",
    initials: "Go",
    color: "#CFFAFE",
    install: { text: "Nothing to install. This uses only the standard library." },
    fileLabel: "flags.go",
    code: ({ baseUrl, environmentKey }) => `package flags

import (
	"crypto/sha256"
	"encoding/binary"
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"slices"
	"strings"
	"time"
)

const (
	baseURL     = "${baseUrl}"
	environment = "${environmentKey}"
)

type Rule struct {
	Attribute string   \`json:"attribute"\`
	Operator  string   \`json:"operator"\`
	Values    []string \`json:"values"\`
	Serve     string   \`json:"serve"\`
}

type State struct {
	Enabled    bool   \`json:"enabled"\`
	Percentage uint32 \`json:"percentage"\`
	Rules      []Rule \`json:"rules"\`
}

type Flag struct {
	Key          string           \`json:"key"\`
	Enabled      bool             \`json:"enabled"\`
	Environments map[string]State \`json:"environments"\`
}

// Load reads every flag of the project. Call it at start-up and refresh it every minute or so.
func Load() (map[string]Flag, error) {
	request, _ := http.NewRequest("GET", baseURL+"/api/sdk/v1/flags", nil)
	request.Header.Set("Authorization", "Bearer "+os.Getenv("OFFLINEFLAG_ACCESS_KEY"))
	response, err := (&http.Client{Timeout: 5 * time.Second}).Do(request)
	if err != nil {
		return nil, err
	}
	defer response.Body.Close()
	if response.StatusCode != 200 {
		return nil, fmt.Errorf("offlineflag answered %d", response.StatusCode)
	}
	var body struct{ Flags []Flag \`json:"flags"\` }
	if err := json.NewDecoder(response.Body).Decode(&body); err != nil {
		return nil, err
	}
	flags := map[string]Flag{}
	for _, flag := range body.Flags {
		flags[flag.Key] = flag
	}
	return flags, nil
}

func bucket(flagKey, userID string) uint32 {
	sum := sha256.Sum256([]byte(flagKey + ":" + userID))
	return binary.BigEndian.Uint32(sum[:4]) % 100
}

func matches(rule Rule, user map[string]string) bool {
	actual, first := user[rule.Attribute], ""
	if len(rule.Values) > 0 {
		first = rule.Values[0]
	}
	switch rule.Operator {
	case "equals":
		return actual == first
	case "not_equals":
		return actual != first
	case "contains":
		return strings.Contains(actual, first)
	case "starts_with":
		return strings.HasPrefix(actual, first)
	case "ends_with":
		return strings.HasSuffix(actual, first)
	case "one_of":
		return slices.Contains(rule.Values, actual)
	case "not_one_of":
		return !slices.Contains(rule.Values, actual)
	}
	return false
}

// IsOn decides a true/false flag for one user; user["id"] is required.
func IsOn(flags map[string]Flag, flagKey string, user map[string]string) bool {
	flag, found := flags[flagKey]
	state, hasState := flag.Environments[environment]
	if !found || !flag.Enabled || !hasState || !state.Enabled {
		return false
	}
	for _, rule := range state.Rules {
		if matches(rule, user) {
			return rule.Serve == "true"
		}
	}
	return bucket(flagKey, user["id"]) < state.Percentage
}`,
  },
  {
    id: "java",
    name: "Java",
    category: "server",
    initials: "Jv",
    color: "#FFE4E6",
    install: {
      text: "Java 11 or newer has an HTTP client built in. Add Jackson to read the JSON.",
      command: "mvn dependency:get -Dartifact=com.fasterxml.jackson.core:jackson-databind:2.17.2",
    },
    fileLabel: "Flags.java",
    code: ({ baseUrl, environmentKey }) => `import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.Map;

public class Flags {
  private static final String BASE_URL = "${baseUrl}";
  private static final String ENVIRONMENT = "${environmentKey}";
  private static final ObjectMapper JSON = new ObjectMapper();

  /** Reads every flag of the project. Call it at start-up and refresh it every minute or so. */
  public static JsonNode load() throws Exception {
    HttpRequest request = HttpRequest.newBuilder(URI.create(BASE_URL + "/api/sdk/v1/flags"))
        .header("Authorization", "Bearer " + System.getenv("OFFLINEFLAG_ACCESS_KEY"))
        .timeout(Duration.ofSeconds(5)).build();
    HttpResponse<String> response = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString());
    if (response.statusCode() != 200) throw new IllegalStateException("Offlineflag answered " + response.statusCode());
    return JSON.readTree(response.body()).get("flags");
  }

  static int bucket(String flagKey, String userId) throws Exception {
    byte[] hash = MessageDigest.getInstance("SHA-256").digest((flagKey + ":" + userId).getBytes(StandardCharsets.UTF_8));
    return (int) (Integer.toUnsignedLong(ByteBuffer.wrap(hash).getInt()) % 100);
  }

  static boolean matches(JsonNode rule, Map<String, String> user) {
    String actual = user.getOrDefault(rule.get("attribute").asText(), "");
    JsonNode values = rule.get("values");
    String first = values.get(0).asText();
    boolean listed = false;
    for (JsonNode value : values) listed |= value.asText().equals(actual);
    return switch (rule.get("operator").asText()) {
      case "equals" -> actual.equals(first);
      case "not_equals" -> !actual.equals(first);
      case "contains" -> actual.contains(first);
      case "starts_with" -> actual.startsWith(first);
      case "ends_with" -> actual.endsWith(first);
      case "one_of" -> listed;
      case "not_one_of" -> !listed;
      default -> false;
    };
  }

  /** Decides a true/false flag for one user; the user map needs an "id". */
  public static boolean isOn(JsonNode flags, String flagKey, Map<String, String> user) throws Exception {
    for (JsonNode flag : flags) {
      if (!flag.get("key").asText().equals(flagKey)) continue;
      JsonNode state = flag.get("environments").get(ENVIRONMENT);
      if (!flag.get("enabled").asBoolean() || state == null || !state.get("enabled").asBoolean()) return false;
      for (JsonNode rule : state.get("rules")) {
        if (matches(rule, user)) return rule.get("serve").asText().equals("true");
      }
      return bucket(flagKey, user.get("id")) < state.get("percentage").asInt();
    }
    return false;
  }
}`,
  },
  {
    id: "ruby",
    name: "Ruby / Rails",
    category: "server",
    initials: "Rb",
    color: "#FEE2E2",
    install: { text: "Nothing to install. This uses only the Ruby standard library." },
    fileLabel: "flags.rb",
    code: ({ baseUrl, environmentKey }) => `require "digest"
require "json"
require "net/http"

module Flags
  BASE_URL = "${baseUrl}"
  ENVIRONMENT = "${environmentKey}"

  # Reads every flag of the project. Call it at start-up and refresh it every minute or so.
  def self.load
    uri = URI("#{BASE_URL}/api/sdk/v1/flags")
    request = Net::HTTP::Get.new(uri, "Authorization" => "Bearer #{ENV.fetch('OFFLINEFLAG_ACCESS_KEY')}")
    response = Net::HTTP.start(uri.host, uri.port, use_ssl: uri.scheme == "https", read_timeout: 5) { |http| http.request(request) }
    raise "Offlineflag answered #{response.code}" unless response.code == "200"
    JSON.parse(response.body)["flags"].to_h { |flag| [flag["key"], flag] }
  end

  def self.bucket(flag_key, user_id)
    Digest::SHA256.digest("#{flag_key}:#{user_id}")[0, 4].unpack1("N") % 100
  end

  def self.matches?(rule, user)
    actual = user[rule["attribute"]].to_s
    values = rule["values"]
    case rule["operator"]
    when "equals" then actual == values[0]
    when "not_equals" then actual != values[0]
    when "contains" then actual.include?(values[0])
    when "starts_with" then actual.start_with?(values[0])
    when "ends_with" then actual.end_with?(values[0])
    when "one_of" then values.include?(actual)
    when "not_one_of" then !values.include?(actual)
    else false
    end
  end

  # Decides a true/false flag for one user, for example { "id" => "u_1842", "country" => "IN" }.
  def self.on?(flags, flag_key, user)
    flag = flags[flag_key]
    state = flag && flag["environments"][ENVIRONMENT]
    return false unless flag && flag["enabled"] && state && state["enabled"]
    rule = state["rules"].find { |candidate| matches?(candidate, user) }
    return rule["serve"] == "true" if rule
    bucket(flag_key, user["id"]) < state["percentage"]
  end
end`,
  },
  {
    id: "php",
    name: "PHP",
    category: "server",
    initials: "Ph",
    color: "#E0E7FF",
    install: { text: "Nothing to install. This uses PHP's built-in functions (the curl extension is on by default)." },
    fileLabel: "flags.php",
    code: ({ baseUrl, environmentKey }) => `<?php

const BASE_URL = "${baseUrl}";
const ENVIRONMENT = "${environmentKey}";

// Reads every flag of the project. Call it once per request or cache it for a minute.
function load_flags(): array {
    $curl = curl_init(BASE_URL . "/api/sdk/v1/flags");
    curl_setopt_array($curl, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 5,
        CURLOPT_HTTPHEADER => ["Authorization: Bearer " . getenv("OFFLINEFLAG_ACCESS_KEY")],
    ]);
    $body = curl_exec($curl);
    if (curl_getinfo($curl, CURLINFO_HTTP_CODE) !== 200) {
        throw new RuntimeException("Offlineflag did not answer");
    }
    $flags = [];
    foreach (json_decode($body, true)["flags"] as $flag) {
        $flags[$flag["key"]] = $flag;
    }
    return $flags;
}

function bucket(string $flagKey, string $userId): int {
    return unpack("N", substr(hash("sha256", "$flagKey:$userId", true), 0, 4))[1] % 100;
}

function matches(array $rule, array $user): bool {
    $actual = (string) ($user[$rule["attribute"]] ?? "");
    $values = $rule["values"];
    return match ($rule["operator"]) {
        "equals" => $actual === $values[0],
        "not_equals" => $actual !== $values[0],
        "contains" => str_contains($actual, $values[0]),
        "starts_with" => str_starts_with($actual, $values[0]),
        "ends_with" => str_ends_with($actual, $values[0]),
        "one_of" => in_array($actual, $values, true),
        "not_one_of" => !in_array($actual, $values, true),
        default => false,
    };
}

// Decides a true/false flag for one user, for example ["id" => "u_1842", "country" => "IN"].
function is_on(array $flags, string $flagKey, array $user): bool {
    $flag = $flags[$flagKey] ?? null;
    $state = $flag["environments"][ENVIRONMENT] ?? null;
    if (!$flag || !$flag["enabled"] || !$state || !$state["enabled"]) return false;
    foreach ($state["rules"] as $rule) {
        if (matches($rule, $user)) return $rule["serve"] === "true";
    }
    return bucket($flagKey, (string) $user["id"]) < $state["percentage"];
}`,
  },
  {
    id: "dotnet",
    name: ".NET (Server)",
    category: "server",
    initials: ".N",
    color: "#EDE9FE",
    install: { text: "Nothing to install. HttpClient and System.Text.Json are part of .NET 8." },
    fileLabel: "Flags.cs",
    code: ({ baseUrl, environmentKey }) => `using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json.Serialization;

public record Rule(string Attribute, string Operator, string[] Values, string Serve);
public record State(bool Enabled, int Percentage, Rule[] Rules);
public record Flag(string Key, bool Enabled, Dictionary<string, State> Environments);
record FlagList([property: JsonPropertyName("flags")] Flag[] Flags);

public static class Flags
{
    const string BaseUrl = "${baseUrl}";
    const string Environment = "${environmentKey}";
    static readonly HttpClient Http = new() { Timeout = TimeSpan.FromSeconds(5) };

    // Reads every flag of the project. Call it at start-up and refresh it every minute or so.
    public static async Task<Dictionary<string, Flag>> LoadAsync()
    {
        var request = new HttpRequestMessage(HttpMethod.Get, BaseUrl + "/api/sdk/v1/flags");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", System.Environment.GetEnvironmentVariable("OFFLINEFLAG_ACCESS_KEY"));
        var response = await Http.SendAsync(request);
        response.EnsureSuccessStatusCode();
        var list = await response.Content.ReadFromJsonAsync<FlagList>(new System.Text.Json.JsonSerializerOptions(System.Text.Json.JsonSerializerDefaults.Web));
        return list!.Flags.ToDictionary(flag => flag.Key);
    }

    static uint Bucket(string flagKey, string userId) =>
        System.Buffers.Binary.BinaryPrimitives.ReadUInt32BigEndian(SHA256.HashData(Encoding.UTF8.GetBytes($"{flagKey}:{userId}"))) % 100;

    static bool Matches(Rule rule, Dictionary<string, string> user)
    {
        var actual = user.GetValueOrDefault(rule.Attribute, "");
        var first = rule.Values[0];
        return rule.Operator switch
        {
            "equals" => actual == first,
            "not_equals" => actual != first,
            "contains" => actual.Contains(first),
            "starts_with" => actual.StartsWith(first),
            "ends_with" => actual.EndsWith(first),
            "one_of" => rule.Values.Contains(actual),
            "not_one_of" => !rule.Values.Contains(actual),
            _ => false,
        };
    }

    // Decides a true/false flag for one user; the user needs an "id".
    public static bool IsOn(Dictionary<string, Flag> flags, string flagKey, Dictionary<string, string> user)
    {
        if (!flags.TryGetValue(flagKey, out var flag) || !flag.Enabled) return false;
        if (!flag.Environments.TryGetValue(Environment, out var state) || !state.Enabled) return false;
        foreach (var rule in state.Rules)
            if (Matches(rule, user)) return rule.Serve == "true";
        return Bucket(flagKey, user["id"]) < state.Percentage;
    }
}`,
  },
  {
    id: "javascript",
    name: "JavaScript (Browser)",
    category: "web",
    initials: "JS",
    color: "#FEF3C7",
    install: { text: "Nothing to install. Browsers have fetch built in." },
    fileLabel: "features.js",
    note: clientNote,
    code: () => `// Asks YOUR server which features are on for the signed-in user.
export async function loadFeatures() {
  const response = await fetch("/api/features", { credentials: "include" });
  if (!response.ok) return {}; // if it fails, keep the safe default: everything off
  return response.json(); // for example { "new-checkout": true }
}

const features = await loadFeatures();
if (features["new-checkout"]) {
  // show the new checkout
}`,
  },
  {
    id: "react",
    name: "React Web",
    category: "web",
    initials: "Re",
    color: "#CFFAFE",
    install: { text: "Nothing to install. This is a small hook that uses fetch." },
    fileLabel: "useFeatures.ts",
    note: clientNote,
    code: () => `import { useEffect, useState } from "react";

// Asks YOUR server which features are on for the signed-in user.
export function useFeatures(): Record<string, boolean> {
  const [features, setFeatures] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch("/api/features", { credentials: "include" })
      .then((response) => (response.ok ? response.json() : {}))
      .then(setFeatures)
      .catch(() => setFeatures({})); // if it fails, keep everything off
  }, []);

  return features;
}

// function Checkout() {
//   const features = useFeatures();
//   return features["new-checkout"] ? <NewCheckout /> : <OldCheckout />;
// }`,
  },
  {
    id: "vue",
    name: "Vue",
    category: "web",
    initials: "Vu",
    color: "#DCFCE7",
    install: { text: "Nothing to install. This is a small composable that uses fetch." },
    fileLabel: "useFeatures.js",
    note: clientNote,
    code: () => `import { onMounted, ref } from "vue";

// Asks YOUR server which features are on for the signed-in user.
export function useFeatures() {
  const features = ref({});

  onMounted(async () => {
    try {
      const response = await fetch("/api/features", { credentials: "include" });
      features.value = response.ok ? await response.json() : {};
    } catch {
      features.value = {}; // if it fails, keep everything off
    }
  });

  return features;
}

// <NewCheckout v-if="features['new-checkout']" />`,
  },
  {
    id: "ios",
    name: "iOS (Swift)",
    category: "mobile",
    initials: "iO",
    color: "#F1F5F9",
    install: { text: "Nothing to install. URLSession is part of iOS." },
    fileLabel: "Features.swift",
    note: clientNote,
    code: () => `import Foundation

// Asks YOUR server which features are on for the signed-in user.
func loadFeatures() async -> [String: Bool] {
    guard let url = URL(string: "https://your-server.example.com/api/features"),
          let (data, response) = try? await URLSession.shared.data(from: url),
          (response as? HTTPURLResponse)?.statusCode == 200,
          let features = try? JSONDecoder().decode([String: Bool].self, from: data)
    else { return [:] } // if it fails, keep everything off
    return features
}

// let features = await loadFeatures()
// if features["new-checkout"] == true { showNewCheckout() }`,
  },
  {
    id: "android",
    name: "Android (Kotlin)",
    category: "mobile",
    initials: "An",
    color: "#DCFCE7",
    install: { text: "Add OkHttp for the request.", command: 'implementation("com.squareup.okhttp3:okhttp:4.12.0")' },
    fileLabel: "Features.kt",
    note: clientNote,
    code: () => `import okhttp3.OkHttpClient
import okhttp3.Request
import org.json.JSONObject

// Asks YOUR server which features are on for the signed-in user. Call it off the main thread.
fun loadFeatures(client: OkHttpClient): Map<String, Boolean> = try {
    val request = Request.Builder().url("https://your-server.example.com/api/features").build()
    client.newCall(request).execute().use { response ->
        if (!response.isSuccessful) return emptyMap() // keep everything off
        val json = JSONObject(response.body!!.string())
        json.keys().asSequence().associateWith { json.getBoolean(it) }
    }
} catch (e: Exception) {
    emptyMap()
}

// if (loadFeatures(client)["new-checkout"] == true) showNewCheckout()`,
  },
  {
    id: "flutter",
    name: "Flutter",
    category: "mobile",
    initials: "Fl",
    color: "#E0F2FE",
    install: { text: "Add the http package.", command: "flutter pub add http" },
    fileLabel: "features.dart",
    note: clientNote,
    code: () => `import 'dart:convert';
import 'package:http/http.dart' as http;

// Asks YOUR server which features are on for the signed-in user.
Future<Map<String, bool>> loadFeatures() async {
  try {
    final response = await http.get(Uri.parse('https://your-server.example.com/api/features'));
    if (response.statusCode != 200) return {}; // keep everything off
    return (jsonDecode(response.body) as Map<String, dynamic>).cast<String, bool>();
  } catch (_) {
    return {};
  }
}

// final features = await loadFeatures();
// if (features['new-checkout'] == true) { /* show the new checkout */ }`,
  },
  {
    id: "react-native",
    name: "React Native",
    category: "mobile",
    initials: "RN",
    color: "#CFFAFE",
    install: { text: "Nothing to install. React Native has fetch built in." },
    fileLabel: "useFeatures.ts",
    note: clientNote,
    code: () => `import { useEffect, useState } from "react";

// Asks YOUR server which features are on for the signed-in user.
export function useFeatures(): Record<string, boolean> {
  const [features, setFeatures] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch("https://your-server.example.com/api/features")
      .then((response) => (response.ok ? response.json() : {}))
      .then(setFeatures)
      .catch(() => setFeatures({})); // if it fails, keep everything off
  }, []);

  return features;
}`,
  },
];
