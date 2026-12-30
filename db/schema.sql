CREATE TABLE IF NOT EXISTS wishlist_items (
    id             integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title          text        NOT NULL CHECK (char_length(title) BETWEEN 1 AND 150),
    description    text        CHECK (char_length(description) <= 500),
    url            text        CHECK (url ~ '^https?://'),
    sort_order     integer     NOT NULL DEFAULT 0,
    is_gifted      boolean     NOT NULL DEFAULT false,
    gifted_by_name text        CHECK (char_length(gifted_by_name) BETWEEN 1 AND 100),
    gifted_at      timestamptz,
    CONSTRAINT gifted_fields_match_status CHECK (
        is_gifted = (gifted_by_name IS NOT NULL)
        AND is_gifted = (gifted_at IS NOT NULL)
    )
);

CREATE TABLE IF NOT EXISTS rsvp_responses (
    id               integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name             text        NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
    brings_something boolean     NOT NULL,
    contribution     text        CHECK (contribution IN ('sektempfang', 'nachtisch_abends', 'nachtisch_feier')),
    message          text        CHECK (char_length(message) <= 1000),
    consent_at       timestamptz NOT NULL,
    created_at       timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT contribution_matches_answer CHECK (brings_something = (contribution IS NOT NULL))
);
