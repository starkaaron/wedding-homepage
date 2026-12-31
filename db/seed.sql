-- Beispielwünsche. Nur einmal ausführen: Jeder weitere Lauf legt sie erneut an.
-- url ist optional. Mit http(s)-Adresse zeigt die Karte den Link "Zum Produkt".
INSERT INTO wishlist_items (title, description, url, sort_order) VALUES
    ('Kochtopf', 'Ein großer Topf mit Deckel für Suppen und Pasta.', 'https://example.com/kochtopf', 10),
    ('Besteck', 'Besteck-Set aus Edelstahl für sechs Personen.', 'https://example.com/besteck', 20),
    ('Deko', 'Kerzenständer oder Vasen in schlichten, natürlichen Farben.', NULL, 30);
