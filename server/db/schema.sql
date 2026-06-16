-- Mengaktifkan ekstensi PostGIS
CREATE EXTENSION IF NOT EXISTS postgis;

-- Tabel Titik Gempa (Point)
CREATE TABLE earthquakes (
    id SERIAL PRIMARY KEY,
    event_id VARCHAR(50) UNIQUE,
    magnitude DECIMAL(3,1) NOT NULL,
    depth_km DECIMAL(6,2),
    location GEOMETRY(Point, 4326) NOT NULL,
    description TEXT,
    felt_area TEXT,
    tsunami_potential BOOLEAN DEFAULT FALSE,
    source VARCHAR(20) DEFAULT 'BMKG',
    event_time TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_earthquakes_location ON earthquakes USING GIST(location);
CREATE INDEX idx_earthquakes_time ON earthquakes(event_time DESC);

-- Tabel Zona Kerawanan (MultiPolygon)
CREATE TABLE hazard_zones (
    id SERIAL PRIMARY KEY,
    zone_name VARCHAR(100) NOT NULL,
    risk_level VARCHAR(20) CHECK (risk_level IN ('rendah','sedang','tinggi','sangat_tinggi')),
    area GEOMETRY(MultiPolygon, 4326) NOT NULL,
    description TEXT,
    population_estimate INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_hazard_zones_area ON hazard_zones USING GIST(area);

-- Tabel Jalur Evakuasi (LineString)
CREATE TABLE evacuation_routes (
    id SERIAL PRIMARY KEY,
    route_name VARCHAR(100) NOT NULL,
    route_path GEOMETRY(LineString, 4326) NOT NULL,
    distance_km DECIMAL(6,2),
    estimated_time_min INTEGER,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_evacuation_routes_path ON evacuation_routes USING GIST(route_path);

-- Tabel Titik Kumpul (Point)
CREATE TABLE assembly_points (
    id SERIAL PRIMARY KEY,
    point_name VARCHAR(100) NOT NULL,
    location GEOMETRY(Point, 4326) NOT NULL,
    capacity INTEGER,
    facilities TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_assembly_points_location ON assembly_points USING GIST(location);

-- Tabel Konten Edukasi
CREATE TABLE education_content (
    id SERIAL PRIMARY KEY,
    category VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    icon VARCHAR(50),
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
