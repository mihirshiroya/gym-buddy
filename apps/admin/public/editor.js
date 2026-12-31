const get = (s) => document.querySelector(s);
const form = get("#editor"),
  select = get("#moves"),
  status = get("output");
let token = "",
  rows = [];
const fields = [
  "id",
  "title",
  "pattern",
  "region",
  "equipment",
  "seated",
  "impact",
  "cue",
  "caption",
  "regression",
  "licence",
];
for (const name of fields) {
  const label = document.createElement("label");
  label.textContent =
    name === "seated"
      ? "Seated compatible"
      : name[0].toUpperCase() + name.slice(1);
  const choices = {
    seated: ["No", "Yes"],
    impact: ["low", "high"],
    pattern: ["mobility", "strength", "cardio", "rest"],
    equipment: ["none", "band", "weights", "machine"],
  }[name];
  const field = document.createElement(choices ? "select" : "input");
  if (choices) for (const value of choices) field.add(new Option(value, value));
  field.name = name;
  field.required = name === "id";
  label.append(field);
  get("#fields").append(label);
}
async function request(path, body) {
  const r = await fetch("/v1/" + path, {
    method: body ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": crypto.randomUUID(),
      Authorization: "Bearer " + token,
    },
    body: JSON.stringify(body),
  });
  if (!r.ok)
    throw Error(
      {
        400: "Complete all fields before publishing.",
        401: "Sign in again.",
        403: "Editor access required.",
        409: "Version conflict. Reload before editing.",
      }[r.status] ?? "Could not complete request.",
    );
  return r.json();
}
function show() {
  const e = rows[select.selectedIndex - 1]?.metadata;
  form.elements.namedItem("id").readOnly = !!e;
  for (const name of fields) {
    const field = form.elements.namedItem(name);
    field.value = e
      ? name === "seated"
        ? e.seated
          ? "Yes"
          : "No"
        : e[name]
      : (field.options?.[0].value ?? "");
  }
}
select.onchange = show;
async function refresh() {
  const [saved, templates] = await Promise.all([
    request("admin/exercises"),
    request("admin/templates"),
  ]);
  const ids = new Set(saved.map((row) => row.metadata.id));
  rows = [
    ...saved,
    ...templates
      .filter((move) => !ids.has(move.id))
      .map((metadata) => ({ metadata, version: 0 })),
  ];
  select.replaceChildren(new Option("New move", ""));
  rows.forEach(({ version, metadata: e }) =>
    select.add(
      new Option(
        version === 0
          ? "Template · " + e.title
          : (e.published ? "Live" : "Draft") +
              " · " +
              e.title +
              " · v" +
              version,
        e.id,
      ),
    ),
  );
  show();
}
async function signOut() {
  try {
    await request("auth/logout", {});
  } finally {
    token = "";
    get("section").hidden = true;
    get("#login").hidden = false;
    rows = [];
    select.replaceChildren();
    form.reset();
  }
}
get("#logout").onclick = () =>
  signOut().catch(() => {
    status.textContent = "Server sign-out failed.";
  });
get("#login").onsubmit = async (event) => {
  event.preventDefault();
  const login = event.target;
  try {
    token = (
      await request("auth/login", Object.fromEntries(new FormData(login)))
    ).token;
    login.reset();
    await refresh();
    get("section").hidden = false;
    login.hidden = true;
    status.textContent = "Signed in";
  } catch (e) {
    status.textContent = e.message;
    if (token) await signOut();
  }
};
form.onsubmit = async (event) => {
  event.preventDefault();
  const exercise = Object.fromEntries(new FormData(form));
  exercise.seated = exercise.seated === "Yes";
  exercise.published = event.submitter.value === "published";
  const version = (rows[select.selectedIndex - 1]?.version ?? 0) + 1;
  if (
    !exercise.published &&
    rows[select.selectedIndex - 1]?.metadata.published &&
    !confirm("This removes the live move from the catalogue. Continue?")
  )
    return;
  try {
    await request("admin/exercises", { version, exercise });
    await refresh();
    status.textContent = "Saved version " + version;
  } catch (e) {
    status.textContent = e.message;
  }
};
