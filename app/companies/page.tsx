import { db } from "../../lib/db";

type SearchParams = Promise<{ q?: string | string[]; city?: string | string[] }>;
type CompanyRow = {
  external_id: string; name: string; category: string; city: string; address: string;
  rating: string | null; reviews_count: number; site: string | null; phone: string | null;
};

const one = (value: string | string[] | undefined) => typeof value === "string" ? value.trim() : "";

export default async function CompaniesPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = one(params.q);
  const city = one(params.city);
  const [citiesResult, companiesResult] = await Promise.all([
    db.query<{ city: string }>("SELECT DISTINCT city FROM companies ORDER BY city"),
    db.query<CompanyRow>(
      `SELECT external_id, name, category, city, address, rating, reviews_count, site, phone
       FROM companies
       WHERE ($1 = '' OR name ILIKE '%' || $1 || '%')
         AND ($2 = '' OR city = $2)
       ORDER BY name, external_id
       LIMIT 100`,
      [q, city]
    )
  ]);

  return <main>
    <header><p className="eyebrow">Polza Agency · test assignment</p><h1>Компании</h1></header>
    <form className="filters" method="GET">
      <label>Поиск по названию<input name="q" defaultValue={q} placeholder="Например, Сфера" /></label>
      <label>Город<select name="city" defaultValue={city}><option value="">Все города</option>{citiesResult.rows.map(({ city }) => <option key={city}>{city}</option>)}</select></label>
      <button type="submit">Найти</button>
      {(q || city) && <a href="/companies">Сбросить</a>}
    </form>
    <p className="result">Найдено: {companiesResult.rowCount}{companiesResult.rowCount === 100 ? "+" : ""}</p>
    <div className="table-wrap"><table>
      <thead><tr><th>Название</th><th>Категория</th><th>Город</th><th>Рейтинг</th><th>Отзывы</th><th>Сайт</th><th>Телефон</th></tr></thead>
      <tbody>{companiesResult.rows.map((company) => <tr key={company.external_id}>
        <td><strong>{company.name}</strong><span>{company.address}</span></td><td>{company.category}</td><td>{company.city}</td>
        <td>{company.rating ?? "—"}</td><td>{company.reviews_count}</td>
        <td>{company.site ? <a href={company.site} target="_blank" rel="noreferrer">Открыть</a> : "—"}</td><td>{company.phone ?? "—"}</td>
      </tr>)}</tbody>
    </table></div>
    {companiesResult.rowCount === 0 && <p className="empty">Ничего не найдено. Измените поисковый запрос или фильтр.</p>}
  </main>;
}
