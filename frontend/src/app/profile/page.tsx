'use client';

import api from "@/axios";

import Link from "next/link";
import Image from "next/image";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FaSignOutAlt, FaUser, FaArrowLeft, FaPlusCircle } from "react-icons/fa";

import Game from "@/interfaces/Game";
import User from "@/interfaces/User";

export default function Profile() {
    const router = useRouter();

    const [user, setUser] = useState<User>();
    const [games, setGames] = useState<Array<Game>>([]);

    useEffect(() => {
        // Check if user is authenticated, if not redirect to login
        api.get("/api/user/me").then(response => {
            setUser(response.data);
            setGames(response.data.games || []);
        }).catch(() => {
            router.push("/login");
        });

    }, [router]);

    const handleLogout = () => {
        api.delete("/api/user/logout").then(() => {
            localStorage.removeItem("user");
            router.push("/login");
        }).catch((error) => {
            console.error("Logout error:", error);
        });
    };

    return (
        <div>
            <nav className="flex justify-between p-4 bg-neutral-900 mb-4 text-white align-center items-center font-openSans">
                <Link href="/" className="text-xl font-bold select-none flex align-center items-center hover:text-blue-400 hover:underline transition-colors duration-200">
                    <FaArrowLeft className="inline mr-2" />
                    Back to Games
                </Link>

                <h2>Logged as <strong>{user?.username || "Guest"}</strong></h2>

                <ul className="flex space-x-4 items-center align-center">
                    <li>
                        <Link href="/profile" className="mr-4 hover:underline flex align-center items-center text-blue-400 hover:text-blue-500 transition-colors duration-200" title="Profile">
                            <FaUser size={24} className="cursor-pointer" />
                        </Link>
                    </li>
                    <li>
                        <button className="flex align-center items-center hover:text-red-400 transition-colors duration-200" title="Logout">
                            <FaSignOutAlt size={24} className="cursor-pointer" onClick={handleLogout} />
                        </button>
                    </li>
                </ul>
            </nav>

            <main>
                <div className="text-center">
                    <h1 className="text-3xl font-bold mb-4">Profile</h1>
                    <h2 className="text-xl mb-2">Username: <strong>{user?.username}</strong></h2>
                    <h2 className="text-xl mb-6">Email: <strong>{user?.email}</strong></h2>
                    
                </div>
                <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    <h2 className="text-2xl font-bold mb-4 col-span-full text-center">My Games ({games.length})</h2>

                    <Link href="/games/create" className="border-2 border-dashed border-gray-300 rounded-md flex flex-col justify-center items-center p-4 text-gray-500 hover:border-blue-400 hover:text-blue-400 transition-colors duration-200 cursor-pointer max-h-[500px]">
                        <FaPlusCircle size={48} className="mb-2" />
                        <span className="text-lg font-semibold">Add New Game</span>
                    </Link>
                    {games.length === 0 ? (
                        <p className="text-center col-span-full">You have not developed any games yet.</p>
                    ) : (
                        games.map((game) => (
                            <Link key={game.id} href={`/games/${game.id}`} className="border border-gray-300 rounded-md text-left cursor-pointer hover:scale-105 transition-transform duration-200 max-h-[500px]">
                                <Image src={"http://localhost:3333/" + game.logo_url} alt={game.title} width={200} height={300} className="mb-2 min-h-[300px] max-h-[300px] w-full object-cover" />
                                <div className="p-4">
                                    <h3 className="text-xl font-semibold mb-2">{game.title}</h3>
                                    <p className="text-gray-600">{game.description.length > 25 ? game.description.slice(0, 25) + "..." : game.description}</p>
                                    <p className="text-sm text-gray-500 mt-2">{game.genres.slice(0, 3).map(genre => genre.name).join(", ") + (game.genres.length > 3 ? ", ..." : "")}</p>
                                    <p className="text-sm text-gray-500">{game.platforms.slice(0, 3).map(platform => platform.name).join(", ") + (game.platforms.length > 3 ? ", ..." : "")}</p>
                                    <p className="text-sm text-gray-500">By {game.developer}</p>
                                </div>
                            </Link>
                        ))
                    )}
                </div>
            </main>
        </div>
    );
}