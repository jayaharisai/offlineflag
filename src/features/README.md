# Features

Create one folder per feature and add only the subfolders it needs. For example:

```text
features/
  example-feature/
    components/  Feature-only UI
    hooks/       Feature-only hooks
    lib/         Feature-only logic
    types/       Feature-only types
```

Keep feature-specific code here. Move a component to `src/components/ui` only when multiple features need to share it.
