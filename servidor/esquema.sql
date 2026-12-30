create table if not exists cajas (h text primary key, creada integer not null, vista integer not null);
create table if not exists piezas (caja text not null, id text not null, rev integer not null, t integer not null, datos blob not null, primary key (caja, id));
