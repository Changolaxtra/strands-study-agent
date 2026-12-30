# Knowledge base

Each subfolder here is a **topic** the agent can select with `select_topic`. Markdown files inside
a topic (nested folders are fine) are the agent's only source of truth — add your own notes as
`.md` files and the agent will pick them up automatically, no code changes required.

Files can link to each other with normal relative Markdown links; the agent can follow a link by
calling `read_file` with the linked path.
