'use client';

import api from "@/axios";
import utils from "@/utils";

import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Register() {
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);

        if(formData.get("password") !== formData.get("confirmPassword")) {
            utils.showError("Passwords do not match");
            return;
        }

        api.post("/api/user/create", {
            username: formData.get("username"),
            email: formData.get("email"),
            password: formData.get("password"),
        }).then(() => {
            router.push("/login");
        }).catch((error) => {
            console.error("Registration error:", error);
            // Display error message to user
            utils.showError(error.response?.data?.error || "Registration failed. Please try again.");
        });
    }

    return (
        <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
            <main className="flex flex-col gap-[32px] row-start-2 items-center sm:items-start">
                <h1 className="text-2xl font-bold text-center">Register Page</h1>
                <form className="flex flex-col gap-4 w-full max-w-sm" onSubmit={handleSubmit}>
                    <input 
                        name="username"
                        type="text"
                        placeholder="Username"
                        className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    />
                    <input
                        name="email"
                        type="email"
                        placeholder="Email"
                        className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    />
                    <input
                        name="password"
                        type="password"
                        placeholder="Password"
                        className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    />
                    <input
                        name="confirmPassword"
                        type="password"
                        placeholder="Confirm Password"
                        className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    />

                    <span id="error" className="hidden text-red-500 text-sm text-center"></span>

                    <label className="flex items-center">
                        <input
                            name="checkbox"
                            type="checkbox"
                            className="border border-gray-300 rounded w-4 h-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                        <span className="ml-2">I agree to the <Link className="text-blue-500 hover:underline" href="/terms">terms and conditions</Link></span>
                    </label>

                    <button
                        type="submit"
                        className="bg-blue-500 text-white rounded px-4 py-2 hover:bg-blue-600 transition-colors cursor-pointer"
                    >
                        Register
                    </button>
                    <small className="text-gray-500">
                        Already have an account? <Link href="/login" className="text-blue-500 hover:underline">Login</Link>
                    </small>
                </form>
            </main>
        </div>
    );
}