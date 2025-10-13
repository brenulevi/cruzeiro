'use client';

import api from "@/axios";
import utils from "@/utils";

import Link from "next/link";
import Image from "next/image";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FaSignOutAlt, FaUser } from "react-icons/fa";

import Game from "@/interfaces/Game";
import User from "@/interfaces/User";

export default function Home() {
  const router = useRouter();

  const [user, setUser] = useState<User>();
  const [games, setGames] = useState<Array<Game>>([]);

  useEffect(() => {
    // Check if user is authenticated, if not redirect to login
    api.get("/api/user/me").then(response => {
      localStorage.setItem("user", JSON.stringify(response.data));
      setUser(response.data);
    }).catch(() => {
      router.push("/login");
    });

    // Get games list
    api.get("/api/games").then(response => {
      setGames(response.data);
    }).catch(error => {
      console.error("Error fetching games:", error);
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

  const filterGames = (event: React.ChangeEvent<HTMLInputElement>) => {
    const filterText = event.target.value.toLowerCase();
    const allGames = JSON.parse(localStorage.getItem("games") || "[]") as Array<Game>;
    const filteredGames = allGames.filter(game => game.title.toLowerCase().includes(filterText));
    setGames(filteredGames);
  }

  return (
    <div>
      <nav className="flex justify-between p-4 bg-neutral-900 mb-4 text-white align-center items-center font-openSans">
        <h1 className="text-xl font-bold select-none">Cruzeiro App</h1>

        <h2>Logged as <strong>{user?.username || "Guest"}</strong></h2>

        <ul className="flex space-x-4 items-center align-center">
          <li>
            <Link href="/profile" className="mr-4 hover:underline flex align-center items-center hover:text-blue-400 transition-colors duration-200" title="Profile">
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
          <div className="flex justify-center mt-4">
            <input
              name="game-filter"
              placeholder="Filter games by title..."
              className="border border-gray-300 rounded-md p-2 w-1/2"
              type="text"
              onChange={filterGames}
            />
            <button className="w-[100px] h-[2.75rem] ml-2 p-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors duration-200 cursor-pointer">
              Filter
            </button>
          </div>
          <div className="mt-8">
            <h2 className="text-2xl font-bold mb-4">Game List</h2>
            {games.length === 0 ? (
              <p>No games available.</p>
            ) : (
              <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {games.map((game) => (
                  <Link key={game.id} href={`/games/${game.id}`} className="border border-gray-300 rounded-md text-left cursor-pointer hover:scale-105 transition-transform duration-200 max-h-[500px]">
                    <Image src={"http://localhost:3333/" + game.logo_url} alt={game.title} width={200} height={300} className="mb-2 min-h-[300px] max-h-[300px] w-full object-cover" />
                    <div className="p-4">
                      <h3 className="text-xl font-semibold mb-2">{game.title}</h3>
                      <p className="text-gray-600">{game.description.length > 25 ? game.description.slice(0, 25) + "..." : game.description}</p>
                      <p className="text-sm text-gray-500 mt-2">{game.genres.slice(0, 3).map(genre => genre.name).join(", ") + (game.genres.length > 3 ? ", ..." : "")}</p>
                      <p className="text-sm text-gray-500">{game.platforms.slice(0, 3).map(platform => platform.name).join(", ") + (game.platforms.length > 3 ? ", ..." : "")}</p>
                      <p className="text-sm text-gray-500">By {game.developer}</p>
                      <p className="text-sm text-gray-500">{utils.compareDate(game.release_date) === 0 ? "Upcoming" : utils.compareDate(game.release_date) === 1 ? "Released" : "Today"} on {new Date(game.release_date).toLocaleDateString()}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
