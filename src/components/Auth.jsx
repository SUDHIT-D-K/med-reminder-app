import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function Auth() {
  const [isSignup, setIsSignup] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });

        if (error) throw error;

        setMessage(
          data.session
            ? "Account created successfully!"
            : "Account created! Check your email to confirm your account."
        );
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "grid",
      placeItems: "center",
      background: "#f8f7ff",
      fontFamily: "Arial"
    }}>
      <form onSubmit={handleSubmit} style={{
        background: "white",
        padding: "35px",
        borderRadius: "16px",
        width: "320px",
        boxShadow: "0 5px 25px #ddd"
      }}>
        <h1 style={{ color: "#8069dc" }}>MediMate ✧</h1>
        <h2>{isSignup ? "Create Account" : "Welcome Back"}</h2>

        <input
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={inputStyle}
        />

        <input
          type="password"
          placeholder="Password (minimum 6 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={6}
          required
          style={inputStyle}
        />

        <button disabled={loading} style={buttonStyle}>
          {loading ? "Please wait..." : isSignup ? "Sign Up" : "Login"}
        </button>

        {message && <p>{message}</p>}

        <p>
          {isSignup ? "Already have an account?" : "New to MediMate?"}
          <button
            type="button"
            onClick={() => {
              setIsSignup(!isSignup);
              setMessage("");
            }}
            style={{
              border: "none",
              background: "none",
              color: "#8069dc",
              cursor: "pointer"
            }}
          >
            {isSignup ? " Login" : " Sign Up"}
          </button>
        </p>
      </form>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "12px",
  margin: "10px 0",
  boxSizing: "border-box",
  border: "1px solid #ddd",
  borderRadius: "8px"
};

const buttonStyle = {
  width: "100%",
  padding: "12px",
  marginTop: "12px",
  background: "#8069dc",
  color: "white",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer"
};