"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { Typography } from "@/components/ui/typography";
import { DataTable } from "@/components/ui/data-table";
import type { FlagRow } from "@/features/flags/flags-data";
import { useToast } from "@/components/ui/toast";
import { saveFlagTableColumns } from "@/app/actions/flags";
import { EnvironmentPicker } from "./EnvironmentPicker";
import { noTargeting } from "./targeting-types";
import { useFlagsView } from "./flags-view";
import type { EnvironmentOption } from "@/features/environments/environment-types";
import styles from "./FlagsTable.module.css";

type EnvironmentDragState = {
  environmentId: string;
  pointerId: number;
  startX: number;
  startY: number;
  active: boolean;
};

type EnvironmentDropTarget = {
  environmentId: string;
  position: "before" | "after";
};

export function FlagsTable({
  environments: projectEnvironments,
  hasProject,
  initialEnvironmentIds,
  projectId,
}: {
  /** The environments of the project chosen in the sidebar; these are the columns that can be added. */
  environments: EnvironmentOption[];
  /** False when no project exists yet, so there is nothing to add environments from. */
  hasProject: boolean;
  /** The columns remembered for this project, in order. Remount (key) the table when the project changes. */
  initialEnvironmentIds: string[];
  /** The project the columns are remembered for. */
  projectId: string;
}) {
  const { showToast } = useToast();
  const saveQueue = useRef<Promise<void>>(Promise.resolve());
  const { isSelected, setSelected, searchQuery, visibleFlags: flagRows } = useFlagsView();
  const [chosenEnvironments, setEnvironments] = useState<EnvironmentOption[]>(() =>
    initialEnvironmentIds.flatMap(
      (id) => projectEnvironments.find((environment) => environment.id === id) ?? [],
    ),
  );
  // Columns follow the project's current environments: renamed ones update, and ones that were
  // deleted or belong to another project (after switching project) disappear.
  const environments = chosenEnvironments.flatMap(
    (chosen) => projectEnvironments.find((environment) => environment.id === chosen.id) ?? [],
  );
  const tableWrapperRef = useRef<HTMLDivElement>(null);
  const environmentDragRef = useRef<EnvironmentDragState | null>(null);
  const previousEnvironmentPositionsRef = useRef<Map<string, number> | null>(null);
  const previousEnvironmentCountRef = useRef(0);
  const [draggingEnvironmentId, setDraggingEnvironmentId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<EnvironmentDropTarget | null>(null);
  const collapseKey = environments.length >= 2;
  const collapseMaintainer = environments.length >= 3;
  const availableEnvironments = projectEnvironments.filter(
    (option) => !environments.some((environment) => environment.id === option.id),
  );
  const commitEnvironmentChange = (nextEnvironments: EnvironmentOption[]) => {
    const headers = tableWrapperRef.current?.querySelectorAll<HTMLElement>(
      'th[data-column^="environment-"]',
    );
    const previousPositions = new Map<string, number>();
    headers?.forEach((header) => {
      const id = header.dataset.column?.slice("environment-".length);
      if (id) previousPositions.set(id, header.getBoundingClientRect().left);
    });
    previousEnvironmentPositionsRef.current = previousPositions;
    setEnvironments(nextEnvironments);
    rememberColumns(nextEnvironments);
  };

  // Saves the chosen columns and their order for this project, one request after another so an
  // older save can never overwrite a newer one.
  const rememberColumns = (nextEnvironments: EnvironmentOption[]) => {
    if (!projectId) return;
    const ids = nextEnvironments.map((environment) => environment.id);
    saveQueue.current = saveQueue.current.then(async () => {
      const result = await saveFlagTableColumns(projectId, ids);
      if (!result.ok) showToast(result.message ?? "Could not save the table layout.");
    });
  };

  const moveEnvironment = (
    environmentId: string,
    targetId: string,
    position: EnvironmentDropTarget["position"],
  ) => {
    const fromIndex = environments.findIndex(({ id }) => id === environmentId);
    const toIndex = environments.findIndex(({ id }) => id === targetId);
    if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return;

    const reordered = [...environments];
    const [movedEnvironment] = reordered.splice(fromIndex, 1);
    const targetIndexAfterRemoval = reordered.findIndex(({ id }) => id === targetId);
    const insertionIndex = targetIndexAfterRemoval + (position === "after" ? 1 : 0);
    reordered.splice(insertionIndex, 0, movedEnvironment);
    commitEnvironmentChange(reordered);
  };

  const moveEnvironmentBy = (environmentId: string, direction: -1 | 1) => {
    const index = environments.findIndex(({ id }) => id === environmentId);
    const target = environments[index + direction];
    if (target) moveEnvironment(environmentId, target.id, direction < 0 ? "before" : "after");
  };

  const getEnvironmentDropTarget = (
    clientX: number,
    clientY: number,
    draggedEnvironmentId: string,
  ): EnvironmentDropTarget | null => {
    const header = document
      .elementFromPoint(clientX, clientY)
      ?.closest<HTMLElement>('th[data-column^="environment-"]');
    const environmentId = header?.dataset.column?.slice("environment-".length);
    if (!header || !environmentId || environmentId === draggedEnvironmentId) return null;

    return {
      environmentId,
      position: clientX < header.getBoundingClientRect().left + header.offsetWidth / 2
        ? "before"
        : "after",
    };
  };

  const startEnvironmentDrag = (
    event: ReactPointerEvent<HTMLButtonElement>,
    environmentId: string,
  ) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    environmentDragRef.current = {
      environmentId,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      active: false,
    };
  };

  const updateEnvironmentDrag = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = environmentDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    if (!drag.active) {
      const distance = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
      if (distance < 5) return;
      drag.active = true;
      setDraggingEnvironmentId(drag.environmentId);
    }

    const nextTarget = getEnvironmentDropTarget(
      event.clientX,
      event.clientY,
      drag.environmentId,
    );
    setDropTarget((current) =>
      current?.environmentId === nextTarget?.environmentId &&
      current?.position === nextTarget?.position
        ? current
        : nextTarget,
    );
  };

  const finishEnvironmentDrag = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = environmentDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    if (drag.active) {
      const target = getEnvironmentDropTarget(
        event.clientX,
        event.clientY,
        drag.environmentId,
      );
      if (target) {
        moveEnvironment(drag.environmentId, target.environmentId, target.position);
      }
    }

    environmentDragRef.current = null;
    setDraggingEnvironmentId(null);
    setDropTarget(null);
  };

  const cancelEnvironmentDrag = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (environmentDragRef.current?.pointerId !== event.pointerId) return;
    environmentDragRef.current = null;
    setDraggingEnvironmentId(null);
    setDropTarget(null);
  };

  const removeEnvironment = (environmentId: string) => {
    commitEnvironmentChange(
      environments.filter((environment) => environment.id !== environmentId),
    );
  };

  useLayoutEffect(() => {
    const previousPositions = previousEnvironmentPositionsRef.current;
    const wrapper = tableWrapperRef.current;
    previousEnvironmentPositionsRef.current = null;
    if (!previousPositions || !wrapper) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const headers = wrapper.querySelectorAll<HTMLElement>(
      'th[data-column^="environment-"]',
    );
    headers.forEach((header) => {
      const columnId = header.dataset.column;
      const environmentId = columnId?.slice("environment-".length);
      if (!columnId || !environmentId) return;

      const previousLeft = previousPositions.get(environmentId);
      const newLeft = header.getBoundingClientRect().left;
      const delta = previousLeft === undefined ? 12 : previousLeft - newLeft;
      if (Math.abs(delta) < 1 && previousLeft !== undefined) return;

      wrapper
        .querySelectorAll<HTMLElement>(`[data-column="${columnId}"]`)
        .forEach((cell) => {
          cell.animate(
            previousLeft === undefined
              ? [
                  { opacity: 0, transform: "translateX(12px)" },
                  { opacity: 1, transform: "translateX(0)" },
                ]
              : [
                  { transform: `translateX(${delta}px)` },
                  { transform: "translateX(0)" },
                ],
            {
              duration: 300,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            },
          );
        });
    });
  }, [environments]);

  useEffect(() => {
    const previousCount = previousEnvironmentCountRef.current;
    previousEnvironmentCountRef.current = environments.length;
    if (environments.length <= previousCount || !tableWrapperRef.current) return;

    tableWrapperRef.current.scrollTo({
      left: tableWrapperRef.current.scrollWidth,
      behavior: "smooth",
    });
  }, [environments.length]);

  const columns = [
  {
    id: "name",
    heading: "Name",
    width: 400,
    value: (row: FlagRow) => (
      <span className={styles.selectCell}>
      <input
        aria-label={`Select ${row.name}`}
        checked={isSelected(row.key)}
        className={styles.checkbox}
        onChange={(event) => setSelected(row.key, event.currentTarget.checked)}
        type="checkbox"
      />
      <Link
        className={styles.flagNameLink}
        href={`/dashboard/flags/${encodeURIComponent(row.key)}`}
        transitionTypes={["flag-detail-forward"]}
      >
        <div className={styles.nameCell}>
          <Typography as="span" variant="text" className={styles.flagName}>{row.name}</Typography>
          <Typography as="span" variant="description">
            {row.description}
          </Typography>
          <div className={`${styles.metadataTags} ${styles.keyMetadata}`}>
            <span className={styles.metadataTag}>
              <Typography as="span" variant="label">Key</Typography>
              <Typography as="span" variant="description2">{row.key}</Typography>
            </span>
          </div>
          <div className={`${styles.metadataTags} ${styles.maintainerMetadata}`}>
            <span className={styles.metadataTag}>
              <Typography as="span" variant="label">Maintainer</Typography>
              <Typography as="span" variant="description2">{row.maintainer}</Typography>
            </span>
          </div>
        </div>
      </Link>
      </span>
    ),
  },
  ...(!collapseKey ? [{
    id: "key",
    heading: "Key",
    width: 250,
    value: (row: FlagRow) => <Typography variant="text">{row.key}</Typography>,
  }] : []),
  ...(!collapseMaintainer ? [{
    id: "maintainer",
    heading: "Maintainer",
    width: 250,
    value: (row: FlagRow) => <Typography variant="text">{row.maintainer}</Typography>,
  }] : []),
    ...(environments.length === 0 ? [{
    id: "add-environment",
    heading: "",
    accessibleHeading: "Add environment",
    width: 200,
    headerAction: (
      <EnvironmentPicker
        available={availableEnvironments}
        hasProject={hasProject}
        totalEnvironments={projectEnvironments.length}
        onSelect={(option) => commitEnvironmentChange([option])}
      />
    ),
    value: () => null,
  }] : []),
    ...environments.map((environment, index) => ({
      id: `environment-${environment.id}`,
      heading: "",
      accessibleHeading: environment.label,
      width: 200,
      className: [
        draggingEnvironmentId === environment.id && styles.draggingColumn,
        dropTarget?.environmentId === environment.id &&
          (dropTarget.position === "before" ? styles.dropBefore : styles.dropAfter),
      ].filter(Boolean).join(" "),
      headingContent: (
        <button
          aria-label={`${environment.label} environment. Drag to reorder or use Left and Right arrow keys.`}
          className={[
            styles.environmentDragHandle,
            draggingEnvironmentId === environment.id && styles.isDragging,
          ].filter(Boolean).join(" ")}
          onPointerDown={(event) => startEnvironmentDrag(event, environment.id)}
          onPointerMove={updateEnvironmentDrag}
          onPointerUp={finishEnvironmentDrag}
          onPointerCancel={cancelEnvironmentDrag}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              moveEnvironmentBy(environment.id, -1);
            } else if (event.key === "ArrowRight") {
              event.preventDefault();
              moveEnvironmentBy(environment.id, 1);
            }
          }}
          type="button"
        >
          <Image
            src="/icons/drag-handle.svg"
            alt=""
            aria-hidden="true"
            className={styles.dragHandleIcon}
            width={12}
            height={12}
          />
          <span aria-hidden="true" className={styles.environmentDot} style={{ backgroundColor: environment.color }} />
          <Typography as="span" variant="description">{environment.label}</Typography>
        </button>
      ),
      headerAction: (
        <div className={styles.environmentHeaderActions}>
          <button
            aria-label={`Remove ${environment.label} environment column`}
            className={styles.removeEnvironment}
            onClick={() => removeEnvironment(environment.id)}
            type="button"
          >
            <Image src="/icons/close.svg" alt="" aria-hidden="true" width={12} height={12} />
          </button>
          {index === environments.length - 1 && availableEnvironments.length > 0 && (
            <EnvironmentPicker
              available={availableEnvironments}
        hasProject={hasProject}
        totalEnvironments={projectEnvironments.length}
              onSelect={(option) =>
                commitEnvironmentChange([...environments, option])
              }
            />
          )}
        </div>
      ),
      value: (row: FlagRow) => {
        const saved = row.environments[environment.id] ?? noTargeting;
        // An environment that is off serves nobody the new value, whatever rollout was set before.
        const state = { enabled: saved.enabled, percentage: saved.enabled ? saved.percentage : 0 };

        return (
          <div className={styles.environmentData}>
            <div className={styles.environmentDataHeader}>
              <span className={state.enabled ? styles.statusOn : styles.statusOff}>
                <Typography as="span" variant="label">
                  {state.enabled ? "On" : "Off"}
                </Typography>
              </span>
              <Typography as="span" variant="text">
                {state.percentage}%
              </Typography>
            </div>
            <div
              aria-label={`${environment.label} rollout`}
              aria-valuemax={100}
              aria-valuemin={0}
              aria-valuenow={state.percentage}
              className={styles.progressTrack}
              role="progressbar"
            >
              <span
                className={styles.progressFill}
                style={{ width: `${state.percentage}%` }}
              />
            </div>
          </div>
        );
      },
    })),
  ];

  return (
    <DataTable
      ariaLabel="Feature flags"
      className={[
        styles.flagTable,
        collapseKey && styles.collapseKey,
        collapseMaintainer && styles.collapseMaintainer,
      ].filter(Boolean).join(" ")}
      columns={columns}
      emptyMessage={
        searchQuery.trim()
          ? "No flags match your search."
          : "No flags yet. Create your first flag to get started."
      }
      getRowKey={(row) => row.key}
      wrapperRef={tableWrapperRef}
      rows={flagRows}
    />
  );
}

