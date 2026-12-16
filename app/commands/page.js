import CommandsTable from "@/components/CommandsTable";
import { ALL_COMMANDS } from "@/data/commands";

export const metadata = { title: "Music Commands" };

export default function CommandsPage() {
  return (
    <main className="main">
      <div className="commands-header">
        <h1>All Commands</h1>
        <p>
          Default prefix: <code>//</code> — slash commands and <code>@Sparky</code> mentions also work
          (for example <code>@Sparky play song name</code>). Pick a category on the left, or search for a command.
        </p>
      </div>
      <CommandsTable commands={ALL_COMMANDS} />
    </main>
  );
}
