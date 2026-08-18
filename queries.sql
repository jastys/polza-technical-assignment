-- 1. Five categories with the most companies
SELECT category, COUNT(*) AS companies_count
FROM companies
GROUP BY category
ORDER BY companies_count DESC, category
LIMIT 5;

-- 2. Average rating by city among companies with at least 10 reviews
SELECT city, ROUND(AVG(rating), 2) AS average_rating, COUNT(*) AS rated_companies
FROM companies
WHERE reviews_count >= 10 AND rating IS NOT NULL
GROUP BY city
ORDER BY average_rating DESC, city;

-- 3. Percentage of companies with a website by category
SELECT
  category,
  COUNT(*) AS companies_count,
  COUNT(*) FILTER (WHERE NULLIF(BTRIM(site), '') IS NOT NULL) AS companies_with_site,
  ROUND(
    100.0 * COUNT(*) FILTER (WHERE NULLIF(BTRIM(site), '') IS NOT NULL) / COUNT(*),
    2
  ) AS companies_with_site_pct
FROM companies
GROUP BY category
ORDER BY companies_with_site_pct DESC, category;
