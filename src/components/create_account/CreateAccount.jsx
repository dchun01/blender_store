import * as Dialog from "@radix-ui/react-dialog";
import * as Form from "@radix-ui/react-form";
import React, { useState, useContext } from "react";
import { AuthContext } from '../../context/AuthContext';
import "@styles/create_account.css";

const CreateAccount = ({ open, onOpenChange }) => {
    const { signUp } = useContext(AuthContext);
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    // Reset form state when modal opens/closes
    React.useEffect(() => {
        if (!open) {
            // Reset state when modal closes
            setError("");
            setIsSuccess(false);
            setIsLoading(false);
        }
    }, [open]);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setIsLoading(true);

        const data = Object.fromEntries(new FormData(event.target));
        
        if (data.password !== data.confirmPassword) {
            setError("Passwords don't match");
            setIsLoading(false);
            return;
        }

        try {
            console.log("Attempting to sign up:", { 
                username: data.username, 
                email: data.email 
            });

            const result = await signUp(data.username, data.password, data.email);
            console.log("Signup successful:", result);
            
            setIsSuccess(true);
            setError("");
            
        } catch (err) {
            console.error("Signup error:", err);
            
            // Handle specific Cognito errors
            if (err.code === 'UsernameExistsException') {
                setError('An account with this username already exists');
            } else if (err.code === 'InvalidPasswordException') {
                setError('Password does not meet requirements');
            } else if (err.code === 'InvalidParameterException') {
                setError('Please check your input and try again');
            } else if (err.code === 'TooManyRequestsException') {
                setError('Too many requests. Please try again later');
            } else {
                setError(err.message || "Sign up failed. Please try again.");
            }
        } finally {
            setIsLoading(false);
        }
    }


    console.log("create ccount", open);
    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <Dialog.Portal>
                <Dialog.Overlay className="radix-overlay" />
                <Dialog.Content className="sign-in-content" onOpenAutoFocus={(event) => event.preventDefault()}>
                    <Dialog.Title className="sign__in_modal__title">
                        Sign Up
                    </Dialog.Title>

                    {error && <p role="alert" className="ErrorMessage">{error}</p>}

                    {isSuccess && (
                        <div className="SuccessMessage">
                            Account created successfully! Please check your email to verify your account before signing in.
                        </div>
                    )}

                    {!isSuccess && (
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
                                    minLength={3}
                                />
                            </Form.Control>

                            <Form.Message match="valueMissing" className="FieldMessage" role="alert">
                                Please enter a username.
                            </Form.Message>
                            <Form.Message match="tooShort" className="FieldMessage" role="alert">
                                Username must be at least 3 characters.
                            </Form.Message>
                        </Form.Field>

                        <Form.Field className="FormField" name="email">
                            <div className="FormLabelRow">
                                <Form.Label className="FormLabel">Email</Form.Label>
                            </div>

                            {/* The input itself */}
                            <Form.Control asChild>
                                <input
                                    className="Input"
                                    type="email"          // or just omit; “text” is the default
                                    name="email"
                                    placeholder="Enter your email"
                                    autoComplete="email"
                                    required
                                />
                            </Form.Control>

                            <Form.Message match="valueMissing" className="FieldMessage" role="alert">
                                Please enter an email address.
                            </Form.Message>
                            <Form.Message match="typeMismatch" className="FieldMessage" role="alert">
                                Please enter a valid email address.
                            </Form.Message>
                        </Form.Field>


                        {/* — Password + Forgot link — */}
                        <Form.Field className="FormField" name="password">
                            <div className="FormLabelRow">
                                <Form.Label className="FormLabel">Password</Form.Label>
                            </div>
                            <Form.Control asChild>
                                <input
                                    className="Input"
                                    type="password"
                                    name="password"
                                    placeholder="Enter your password"
                                    required
                                    minLength={7}
                                />
                            </Form.Control>
                            <Form.Message match="valueMissing" className="FieldMessage" role="alert">
                                Please enter a password.
                            </Form.Message>
                            <Form.Message match="tooShort" className="FieldMessage" role="alert">
                                Password must be at least 7 characters.
                            </Form.Message>
                        </Form.Field>

                        <Form.Field className="FormField" name="confirmPassword">
                            <div className="FormLabelRow">
                                <Form.Label className="FormLabel">Confirm Password</Form.Label>
                            </div>
                            <Form.Control asChild>
                                <input
                                    className="Input"
                                    name="confirmPassword"
                                    type="password"
                                    placeholder="Enter your password"
                                    required
                                    minLength={7}
                                />
                            </Form.Control>

                            <Form.Message match="valueMissing" className="FieldMessage" role="alert">
                                Please confirm your password.
                            </Form.Message>
                            <Form.Message match="tooShort" className="FieldMessage" role="alert">
                                Password must be at least 7 characters.
                            </Form.Message>
                        </Form.Field>

                        {/* — Bottom buttons — */}
                        <div className="FormFooter">
                            <Form.Submit asChild>
                                <button className="PrimaryButton" disabled={isLoading}>
                                    {isLoading ? 'Creating Account...' : 'Sign up'}
                                </button>
                            </Form.Submit>
                        </div>
                    </Form.Root>
                    )}
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}

export default CreateAccount;