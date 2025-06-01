# TipSpotter

This is a NextJS application called TipSpotter, designed to help drivers find and verify places that offer tips.

## Features

- Users can input place details: name, address, location (Google Maps link or coordinates), notes, and tip availability.
- Search for places by name or area.
- Add new places through a dedicated form.
- Report a place as 'correct' (confirming tip availability).
- View statistics on how many users have confirmed a place.

## Getting Started

### Prerequisites

- Node.js (version recommended by Next.js, typically latest LTS)
- npm or yarn
- Supabase account and a new project created.

### Setup

1.  **Clone the repository:**
    ```bash
    git clone <repository_url>
    cd tipspotter
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    # or
    yarn install
    ```

3.  **Set up Supabase:**
    *   Go to your Supabase project dashboard.
    *   In the SQL Editor, run the following SQL to create the necessary tables:

        ```sql
        -- Create the 'places' table
        CREATE TABLE public.places (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            name TEXT NOT NULL,
            address TEXT NOT NULL,
            location TEXT NOT NULL,
            note TEXT,
            has_tip BOOLEAN DEFAULT FALSE,
            created_at TIMESTAMPTZ DEFAULT NOW()
        );

        -- Create the 'reports' table
        CREATE TABLE public.reports (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            place_id UUID NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
            ip_address TEXT, -- For basic spam prevention attempt, can be enhanced
            created_at TIMESTAMPTZ DEFAULT NOW()
        );

        -- Enable Row Level Security (RLS) for the tables
        ALTER TABLE public.places ENABLE ROW LEVEL SECURITY;
        ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

        -- Create RLS policies to allow public access (as per "no login needed" requirement)
        -- For 'places' table
        CREATE POLICY "Allow public read access to places" ON public.places
        FOR SELECT USING (true);

        CREATE POLICY "Allow public insert access to places" ON public.places
        FOR INSERT WITH CHECK (true);

        -- For 'reports' table
        CREATE POLICY "Allow public read access to reports" ON public.reports
        FOR SELECT USING (true);

        CREATE POLICY "Allow public insert access to reports" ON public.reports
        FOR INSERT WITH CHECK (true);

        -- Optional: Create an index on reports.place_id for faster lookups
        CREATE INDEX idx_reports_place_id ON public.reports(place_id);
        
        -- Optional: Create an index on places.name and places.address for faster text search if not using FTS
        CREATE INDEX idx_places_name ON public.places USING gin (to_tsvector('simple', name));
        CREATE INDEX idx_places_address ON public.places USING gin (to_tsvector('simple', address));

        ```

4.  **Configure Environment Variables:**
    *   Create a `.env.local` file in the root of your project.
    *   Copy the contents of `.env.local.example` into it.
    *   Replace `your_supabase_url` with your Supabase project URL (API section in Supabase dashboard).
    *   Replace `your_supabase_anon_key` with your Supabase project anon key (API section in Supabase dashboard).

    Your `.env.local` file should look like this:
    ```
    NEXT_PUBLIC_SUPABASE_URL="https://xyz.supabase.co"
    NEXT_PUBLIC_SUPABASE_ANON_KEY="ey..."
    ```

5.  **Run the development server:**
    ```bash
    npm run dev
    # or
    yarn dev
    ```
    Open [http://localhost:9002](http://localhost:9002) (or the port specified in your `package.json`) with your browser to see the result.

## Building for Production

To build the application for production:

```bash
npm run build
```

Then, to start the production server:

```bash
npm run start
```

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!
```