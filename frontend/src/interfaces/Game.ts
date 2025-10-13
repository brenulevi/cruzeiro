import Genre from "./Genre";
import Platform from "./Platform";

export default interface Game {
  id: string;
  title: string;
  genres: Array<Genre>;
  platforms: Array<Platform>;
  logo_url: string;
  developer: string;
  release_date: string;
  description: string;
};