'use client';

import api from "@/axios";

import Link from "next/link";
import Image from "next/image";

import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { FaSignOutAlt, FaUser, FaArrowLeft, FaPlusCircle, FaInfo } from "react-icons/fa";

import User from "@/interfaces/User";
import Genre from "@/interfaces/Genre";
import Platform from "@/interfaces/Platform";

export default function CreateGame() {
    const router = useRouter();

    const [user, setUser] = useState<User>();
    const [genres, setGenres] = useState<Array<Genre>>([]);
    const [selectedGenres, setSelectedGenres] = useState<Array<Genre>>([]);
    const [platforms, setPlatforms] = useState<Array<Platform>>([]);
    const [selectedPlatforms, setSelectedPlatforms] = useState<Array<Platform>>([]);

    // Check if user is authenticated, if not redirect to login
    useEffect(() => {
        api.get("/api/user/me").then(response => {
            setUser(response.data);
        }).catch(() => {
            router.push("/login");
        });

        api.get("/api/genres").then(response => {
            setGenres(response.data);
        }).catch(() => {
            console.error("Error fetching genres");
        });

        api.get("/api/platforms").then(response => {
            setPlatforms(response.data);
        }).catch(() => {
            console.error("Error fetching platforms");
        });

    }, [router]);

    useEffect(() => {
        console.log("Selected genres:", selectedGenres);
    }, [selectedGenres]);

    const handleLogout = () => {
        api.delete("/api/user/logout").then(() => {
            localStorage.removeItem("user");
            router.push("/login");
        }).catch((error) => {
            console.error("Logout error:", error);
        });
    };

    const addGenre = () => {
        const selectElement = document.getElementById("genres") as HTMLSelectElement;
        const genreId = selectElement.value;
        const genre = genres.find(g => g.id == genreId);
        if (genre && !selectedGenres.includes(genre)) {
            setSelectedGenres([...selectedGenres, genre]);
        }
    }

    const addPlatform = () => {
        const selectElement = document.getElementById("platforms") as HTMLSelectElement;
        const platformId = selectElement.value;
        const platform = platforms.find(p => p.id == platformId);
        if (platform && !selectedPlatforms.includes(platform)) {
            setSelectedPlatforms([...selectedPlatforms, platform]);
        }
    }

    const removeGenre = (genreId: string) => {
        setSelectedGenres(selectedGenres.filter(g => g.id !== genreId));
    }

    const removePlatform = (platformId: string) => {
        setSelectedPlatforms(selectedPlatforms.filter(p => p.id !== platformId));
    }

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
                    <h1 className="text-3xl font-bold mb-4">Create New Game</h1>
                </div>
                <div className="bg-white text-gray-700 max-w-3xl mx-auto p-6 rounded-lg shadow-md">
                    <form action="/api/game/create" method="POST" encType="multipart/form-data" className="space-y-4">
                        <div>
                            <label htmlFor="title" className="block text-sm font-medium text-gray-700">Title</label>
                            <input type="text" name="title" id="title" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500" />
                        </div>
                        <div>
                            <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
                            <textarea name="description" id="description" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500" rows={4}></textarea>
                        </div>
                        <div className="flex justify-between space-x-4">
                            <div className="w-1/2">
                                <label htmlFor="genres" className="block text-sm font-medium text-gray-700">
                                    Genres
                                    <FaInfo className="inline-block ml-2 bg-gray-200 text-gray-500 rounded-full p-1 mr-2" />
                                </label>
                                <div>
                                    <select name="genres" id="genres" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500">
                                        <option value="#" disabled selected>
                                            Select a genre
                                        </option>
                                        {genres.filter((genre) => !selectedGenres.includes(genre)).map((genre) => (
                                            <option key={genre.id} value={genre.id}>{genre.name}</option>
                                        ))}
                                    </select>
                                    <button type="button" className="mt-2 text-blue-500 hover:underline cursor-pointer" onClick={addGenre}>
                                        <FaPlusCircle className="inline mr-1" />
                                        Add Genre
                                    </button>
                                    <div>
                                        {selectedGenres.map((genre) => (
                                            <span
                                                key={genre.id}
                                                className="inline-block bg-blue-100 text-blue-800 text-sm px-2 py-1 rounded-full mr-2 mt-2 hover:bg-red-100 hover:text-red-800 cursor-pointer"
                                                onClick={() => removeGenre(genre.id)}
                                            >
                                                {genre.name}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className="w-1/2">
                                <label htmlFor="platforms" className="block text-sm font-medium text-gray-700">
                                    Platforms
                                    <FaInfo className="inline-block ml-2 bg-gray-200 text-gray-500 rounded-full p-1 mr-2" />
                                </label>
                                <div>
                                    <select name="platforms" id="platforms" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500">
                                        <option value="#" disabled selected>
                                            Select a platform
                                        </option>
                                        {platforms.filter((platform) => !selectedPlatforms.includes(platform)).map((platform) => (
                                            <option key={platform.id} value={platform.id}>{platform.name}</option>
                                        ))}
                                    </select>
                                    <button type="button" className="mt-2 text-blue-500 hover:underline cursor-pointer" onClick={addPlatform}>
                                        <FaPlusCircle className="inline mr-1" />
                                        Add Platform
                                    </button>
                                    <div>
                                        {selectedPlatforms.map((platform) => (
                                            <span
                                                key={platform.id}
                                                className="inline-block bg-blue-100 text-blue-800 text-sm px-2 py-1 rounded-full mr-2 mt-2 hover:bg-red-100 hover:text-red-800 cursor-pointer"
                                                onClick={() => removePlatform(platform.id)}
                                            >
                                                {platform.name}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div>
                            <label htmlFor="release_date" className="block text-sm font-medium text-gray-700">Release Date</label>
                            <input type="date" name="release_date" id="release_date" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500" />
                        </div>
                        <div>
                            <label htmlFor="status" className="block text-sm font-medium text-gray-700">Status</label>
                            <select name="status" id="status" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500">
                                <option value="upcoming">Upcoming</option>
                                <option value="released">Released</option>
                                <option value="beta">Beta</option>
                            </select>
                        </div>
                        <div className="flex justify-between md:space-x-4">
                            <div>
                                <label htmlFor="logo" className="block text-sm font-medium text-gray-700">Game Logo</label>
                                <input type="file" name="logo" id="logo" accept="image/*" required className="mt-1 block w-full text-gray-700" />
                                <p className="mt-2 text-xs text-gray-500">Upload a logo image for the game.</p>
                            </div>

                            <button
                                type="submit"
                                className="mt-4 bg-blue-500 text-white px-4 py-2 rounded-md shadow-sm hover:bg-blue-600 cursor-pointer transition-colors duration-200 self-end h-[40px] md:mt-auto"
                            >
                                Create Game
                            </button>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
}