// src/App.js
import React, { useEffect, useRef, useState } from "react";
import { Authenticator } from "@aws-amplify/ui-react";
import "@aws-amplify/ui-react/styles.css";
import { generateClient } from "aws-amplify/api";

const client = generateClient();

/** Pretty-print Amplify GraphQL errors instead of [object Object] */
function niceError(e, context = "") {
  // Many Amplify GraphQL errors appear in e.errors[0].message
  const msg =
    e?.errors?.[0]?.message ||
    e?.message ||
    (typeof e === "string" ? e : JSON.stringify(e, null, 2));
  console.error(context ? `${context}:` : "GraphQL error:", e);
  alert(`${context ? context + " — " : ""}${msg}`);
}

/* =======================
   GraphQL for Amplify_Note
   ======================= */

// Query: listAmplify_Notes
const LIST_NOTES = /* GraphQL */ `
  query ListAmplify_Notes(
    $filter: TableAmplify_NoteFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listAmplify_Notes(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items { id name }
      nextToken
    }
  }
`;

// Mutation: createAmplify_Note(input: CreateAmplify_NoteInput!)
const CREATE_NOTES = /* GraphQL */ `
  mutation CreateAmplify_Note($input: CreateAmplify_NoteInput!) {
    createAmplify_Note(input: $input) { id name }
  }
`;

// Mutation: deleteAmplify_Note(input: DeleteAmplify_NoteInput!)
const DELETE_NOTES = /* GraphQL */ `
  mutation DeleteAmplify_Note($input: DeleteAmplify_NoteInput!) {
    deleteAmplify_Note(input: $input) { id }
  }
`;

// (Optional) Update & subscription if you want later:
// const UPDATE_NOTES = /* GraphQL */ `
//   mutation UpdateAmplify_Note($input: UpdateAmplify_NoteInput!) {
//     updateAmplify_Note(input: $input) { id name }
//   }
// `;
// const ON_CREATE = /* GraphQL */ `
//   subscription OnCreateAmplify_Note($id: ID, $name: String) {
//     onCreateAmplify_Note(id: $id, name: $name) { id name }
//   }
// `;

function NotesUi() {
  const [notes, setNotes] = useState([]);
  const [form, setForm] = useState({ name: "" });
  const nextTokenRef = useRef(null);
  // const subRef = useRef(null); // if you enable subscription later

  async function fetchNotes(reset = false) {
    try {
      const { data } = await client.graphql({
        query: LIST_NOTES,
        variables: { limit: 50, nextToken: reset ? null : nextTokenRef.current },
        authMode: "userPool",
      });
      const page = data?.listAmplify_Notes;
      nextTokenRef.current = page?.nextToken ?? null;
      setNotes(reset ? (page?.items ?? []) : [...notes, ...(page?.items ?? [])]);
    } catch (e) {
      niceError(e, "Fetch notes failed");
    }
  }

  async function addNote() {
    const name = form.name.trim();
    if (!name) return;
    try {
      await client.graphql({
        query: CREATE_NOTES,
        variables: { input: { name } },
        authMode: "userPool",
      });
      setForm({ name: "" });
      await fetchNotes(true);
    } catch (e) {
      niceError(e, "Create note failed");
    }
  }

  async function removeNote(id) {
    try {
      await client.graphql({
        query: DELETE_NOTES,
        variables: { input: { id } },
        authMode: "userPool",
      });
      await fetchNotes(true);
    } catch (e) {
      niceError(e, "Delete note failed");
    }
  }

  useEffect(() => {
    // This component only mounts after authentication
    fetchNotes(true);

    // If you want realtime later:
    // try {
    //   subRef.current = client.graphql({ query: ON_CREATE, authMode: "userPool" }).subscribe({
    //     next: ({ data }) => {
    //       const item = data?.onCreateAmplify_Note;
    //       if (!item) return;
    //       setNotes((prev) => (prev.find((n) => n.id === item.id) ? prev : [item, ...prev]));
    //     },
    //     error: (err) => console.error("Subscription error:", err),
    //   });
    // } catch (e) {}
    // return () => subRef.current?.unsubscribe?.();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ maxWidth: 720, margin: "2rem auto", padding: 16 }}>
      <div style={{ display: "grid", gap: 8, marginTop: 24 }}>
        <input
          placeholder="New note name"
          value={form.name}
          onChange={(e) => setForm({ name: e.target.value })}
        />
        <button onClick={addNote} disabled={!form.name.trim()}>
          Create note
        </button>
      </div>

      <ul style={{ marginTop: 24 }}>
        {notes.map((n) => (
          <li key={n.id} style={{ marginBottom: 8 }}>
            {n.name}{" "}
            <button onClick={() => removeNote(n.id)}>Delete</button>
          </li>
        ))}
      </ul>

      {nextTokenRef.current && (
        <button onClick={() => fetchNotes(false)} style={{ marginTop: 12 }}>
          Load more
        </button>
      )}
    </div>
  );
}

export default function App() {
  return (
    <Authenticator>
      {({ signOut, user }) => (
        <>
          <div style={{ maxWidth: 720, margin: "1rem auto", padding: 16 }}>
            <h2>Welcome {user?.username}</h2>
          </div>
          <NotesUi />
          <div style={{ maxWidth: 720, margin: "0 auto", padding: 16 }}>
            <button onClick={signOut} style={{ marginTop: 24 }}>
              Sign out
            </button>
          </div>
        </>
      )}
    </Authenticator>
  );
}
 