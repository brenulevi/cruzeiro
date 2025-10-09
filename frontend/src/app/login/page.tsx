'use client';

export default function Login() {
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        // Handle login logic here

        console.log("Login form submitted");
    };

    return (
        <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
            <main className="flex flex-col gap-[32px] row-start-2 items-center sm:items-start">
                <h1 className="text-2xl font-bold text-center">Login Page</h1>
                <form className="flex flex-col gap-4 w-full max-w-sm" onSubmit={handleSubmit}>
                    <input
                        type="text"
                        placeholder="Email"
                        className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                        type="submit"
                        className="bg-blue-500 text-white rounded px-4 py-2 hover:bg-blue-600 transition-colors cursor-pointer"
                    >
                        Login
                    </button>
                    <small className="text-gray-500">
                        Don't have an account? <a href="/register" className="text-blue-500 hover:underline">Register</a>
                    </small>
                </form>
            </main>
        </div>
    );
}