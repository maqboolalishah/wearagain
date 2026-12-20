import { setBlocked } from "@/app/actions/admin";
import { ActionButton } from "@/components/admin/action-button";
import { PageHeader, Panel, Table } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { data } from "@/lib/data";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Users" };

export default async function AdminUsers() {
  const users = await data.adminListUsers();
  return (
    <>
      <PageHeader title="Users">Block a user to stop them bidding or buying auction lots. They can still browse.</PageHeader>
      <Panel>
        <Table head={["User", "Phone", "Joined", "Role", ""]} empty={users.length ? undefined : "No users yet."}>
          {users.map((u) => (
            <tr key={u.id}>
              <td className="px-5 py-3">
                <p className="font-medium">{u.fullName || "—"}</p>
                <p className="text-xs text-ink-soft">{u.email}</p>
              </td>
              <td className="px-5 py-3">{u.phone || "—"}</td>
              <td className="px-5 py-3">{formatDate(u.createdAt)}</td>
              <td className="px-5 py-3">
                <span className="flex gap-1.5">
                  <Badge tone={u.role === "admin" ? "ember" : "neutral"}>{u.role}</Badge>
                  {u.blocked ? <Badge tone="alert">Blocked</Badge> : null}
                </span>
              </td>
              <td className="px-5 py-3 text-right">
                {u.role === "admin" ? null : u.blocked ? (
                  <ActionButton action={setBlocked.bind(null, u.id, false)}>Unblock</ActionButton>
                ) : (
                  <ActionButton action={setBlocked.bind(null, u.id, true)} confirm={`Block ${u.email} from bidding?`}>
                    Block bidding
                  </ActionButton>
                )}
              </td>
            </tr>
          ))}
        </Table>
      </Panel>
    </>
  );
}
