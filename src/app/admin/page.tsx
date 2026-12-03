"use client";

import { Loading } from "~/components/atom/Loading";
import { SessionGate } from "~/components/molecule/SessionGate";
import { AdminPanel } from "~/components/molecule/AdminPanel";
import { useViewer } from "~/hooks/useViewer";

export default function AdminPage() {
  const viewer = useViewer();

  if (viewer.status === "loading") {
    return <Loading />;
  }

  if (!viewer.isAdmin || viewer.fid === undefined) {
    return (
      <div className="flex flex-col justify-center items-center w-full min-h-dvh bg-background text-white p-4 ">
        <div className="text-center max-w-md">
          <h1 className="text-danger text-2xl mb-4">ACCESS DENIED</h1>
          <p className="text-muted mb-4">You do not have permission to access the admin panel.</p>
          <div className="text-muted text-sm">
            <p>This page is restricted to system administrators only.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <SessionGate expectedFid={viewer.fid} fullScreen>
      <AdminPanel />
    </SessionGate>
  );
}