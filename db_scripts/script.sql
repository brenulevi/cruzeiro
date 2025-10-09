create database cruzeiro owner cruzeiro_admin;

\c cruzeiro cruzeiro_admin

create table users (
    id integer primary key not null,
    username varchar(50) unique not null,
    password varchar(255) not null,
    email varchar(100) unique not null,
    created_at timestamp default current_timestamp
);

create table game_categories (
    id serial primary key,
    name varchar(100) unique not null
);

create table games (
    id integer primary key not null,
    title varchar(100) unique not null,
    description text,
    status integer not null,
    developer varchar(50) references users(username) not null,
    release_date date
);

create table game_category_mapping (
    game_id int references games(id),
    category_id int references game_categories(id),
    primary key (game_id, category_id)
);