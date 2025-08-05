import * as Dialog from "@radix-ui/react-dialog";
import * as Form from "@radix-ui/react-form";
import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from '../../context/AuthContext';
import '@styles/sign_in.css';
export default function SignIn({ open, onOpenChange, onCreateAccount }) {
    const navigate = useNavigate();
    const { login } = useContext(AuthContext);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setSubmitting(true);

        const fd = new FormData(event.target);
        const username = fd.get("username");
        const password = fd.get("password");

        try {
            await login(username, password);   // <- goes to AuthService → /auth/login
            onOpenChange(false);               // close modal on success
        } catch (e) {
            setError(e.response?.data?.message || e.message || "Sign‑in failed");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <Dialog.Portal>
                <Dialog.Overlay className="radix-overlay" />
                <Dialog.Content className="sign-in-content" onOpenAutoFocus={(event) => event.preventDefault()}>
                    <Dialog.Title className="sign__in_modal__title">
                        Sign In
                    </Dialog.Title>

                    {error && (
                        <div className="ErrorBanner">
                            {error}
                        </div>
                    )}

                    <Form.Root onSubmit={handleSubmit}>
                        {/* — Email — */}
                        <Form.Field className="FormField" name="username">
                            <div className="FormLabelRow">
                                <Form.Label className="FormLabel">Username</Form.Label>
                            </div>

                            {/* The input itself */}
                            <Form.Control asChild>
                                <input
                                    className="Input"
                                    type="text"          // or just omit; “text” is the default
                                    name="username"
                                    placeholder="Enter your username"
                                    autoComplete="username"
                                    required
                                />
                            </Form.Control>
                        </Form.Field>


                        {/* — Password + Forgot link — */}
                        <Form.Field className="FormField" name="password">
                            <div className="FormLabelRow">
                                <Form.Label className="FormLabel">Password</Form.Label>
                                <button
                                    type="button"
                                    className="LinkButton"
                                    onClick={() => {
                                        onOpenChange(false); // Close modal
                                        navigate('/forgot-password');
                                    }}
                                >
                                    Forgot password?
                                </button>
                            </div>
                            <Form.Control asChild>
                                <input
                                    className="Input"
                                    type="password"
                                    name="password"
                                    placeholder="Enter your password"
                                    required
                                />
                            </Form.Control>
                        </Form.Field>

                        {/* — Bottom buttons — */}
                        <div className="FormFooter">
                            <button
                                type="button"
                                className="SecondaryButton"
                                onClick={() => {
                                    if (onCreateAccount) onCreateAccount();
                                }}
                            >
                                Create an account
                            </button>
                            <Form.Submit asChild>
                                <button className="PrimaryButton" disabled={submitting}>
                                    {submitting ? "Signing in…" : "Sign in"}
                                </button>
                            </Form.Submit>
                        </div>
                    </Form.Root>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>

    );
}
