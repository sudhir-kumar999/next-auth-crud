export default function HomePage() {
  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <h1>Welcome to Supabase Auth App</h1>

      <p>Next.js + Supabase Authentication with Roles</p>

      <div style={{ marginTop: "20px" }}>
        <a href="/login">
          <button style={{ marginRight: "10px" }}>Login</button>
        </a>

        <a href="/signup">
          <button>Signup</button>
        </a>
      </div>
    </div>
  );
}
