create database cruzeiro owner cruzeiro_admin;

\c cruzeiro cruzeiro_admin

create table users (
    id integer primary key not null,
    username varchar(50) unique not null,
    password varchar(255) not null,
    email varchar(100) unique not null,
    created_at timestamp default current_timestamp
);

create table genres (
    id serial primary key,
    name varchar(100) unique not null
);

create table platforms (
    id serial primary key,
    name varchar(100) unique not null
);

create table games (
    id integer primary key not null,
    title varchar(100) unique not null,
    description text,
    status integer not null,
    developer varchar(50) references users(username) not null,
    logo_url varchar(256) default "uploads/logo.png",
    release_date date
);

create table game_genre (
    game_id int references games(id),
    genre_id int references genres(id),
    primary key (game_id, genre_id)
);

create table game_platform (
    game_id int references games(id),
    platform_id int references platforms(id),
    primary key (game_id, platform_id)
);