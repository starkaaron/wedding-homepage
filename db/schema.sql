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
    names            text[]      NOT NULL,
    guest_count      integer     NOT NULL CHECK (guest_count BETWEEN 1 AND 20),
    brings_something boolean     NOT NULL,
    time_slot        text        CHECK (time_slot IN ('Sektempfang', 'Abends')),
    taste            text        CHECK (taste IN ('Salzig', 'Süß')),
    message          text        CHECK (char_length(message) <= 1000),
    consent_at       timestamptz NOT NULL,
    created_at       timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT guest_count_matches_names CHECK (guest_count = cardinality(names)),
    CONSTRAINT names_are_filled CHECK (array_position(names, NULL) IS NULL AND '' <> ALL (names)),
    CONSTRAINT names_length CHECK (char_length(array_to_string(names, '')) <= 2000),
    CONSTRAINT contribution_matches_answer CHECK (
        brings_something = (time_slot IS NOT NULL)
        AND brings_something = (taste IS NOT NULL)
    )
);
