import { fmtDate } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { MessageComposer } from "./message-composer";

type Msg = { _id: unknown; body: string; senderRole: string; createdAt: Date };

export function MessageThread({ messages, viewerRole, applicationId, otherName, disabled }: { messages: Msg[]; viewerRole: "student" | "employer"; applicationId: string; otherName: string; disabled?: string }) {
  return (
    <section id="messages" className="scroll-mt-24 rounded-panel border border-line bg-paper-raised">
      <header className="border-b border-line px-5 py-4">
        <h2 className="text-lg font-bold">Messages</h2>
        <p className="text-sm text-ink-muted">Conversation with {otherName}. Keep it professional — messages are kept with the application.</p>
      </header>
      <ol className="max-h-[480px] space-y-3 overflow-y-auto px-5 py-5">
        {messages.length === 0 && <li className="py-6 text-center text-sm text-ink-muted">No messages yet.</li>}
        {messages.map((m) => {
          const mine = m.senderRole === viewerRole;
          return (
            <li key={String(m._id)} className={cn("flex", mine ? "justify-end" : "justify-start")}>
              <div className={cn("max-w-[85%] rounded-[16px] px-4 py-2.5", mine ? "rounded-br-[4px] bg-sky text-white" : "rounded-bl-[4px] bg-paper-sunk text-ink")}>
                <p className="whitespace-pre-line text-[15px] leading-relaxed">{m.body}</p>
                <p className={cn("mt-1 text-[11px]", mine ? "text-white/60" : "text-ink-muted")}>{fmtDate(m.createdAt, "dateTime")}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="border-t border-line p-4">{disabled ? <p className="text-sm text-ink-muted">{disabled}</p> : <MessageComposer applicationId={applicationId} />}</div>
    </section>
  );
}
