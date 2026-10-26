import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PaginationComponent from '../../Components/Common/PaginationComponent';
import { getAllCompanies } from '../../Services/CompanyService';
import defaultCompanyImage from '../../assets/default-workplace.svg';

export default function CompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  async function fetchCompanies(pageNumber = 0) {
    setLoading(true);
    setError(false);

    try {
      const response = await getAllCompanies({
        page: pageNumber,
        size: 10,
      });
      setCompanies(response.data.content);
      setPage(response.data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  function loadCompanies() {
    fetchCompanies(0);
  }

  function changePage(search) {
    fetchCompanies(search.page);
  }

  function renderCompany(company) {
    return (
      <article key={company.id} className="flex flex-col gap-4 border border-gray-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <img
          src={company.logoUrl || defaultCompanyImage}
          alt={company.name}
          className="h-16 w-16 shrink-0 border border-gray-100 object-cover"
        />

        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-bold text-[#1a1a2e]">{company.name}</h2>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
            <span>{company.industry || 'Industry not specified'}</span>
            <span>{company.employees || 'Company size not specified'}</span>
          </div>
          <p className="mt-2 line-clamp-2 text-sm text-gray-600">{company.description || 'No company description yet.'}</p>
        </div>

        <Link to={`/companies/${company.id}`} className="shrink-0 bg-[#FF8C42] px-5 py-2 text-center text-sm font-bold text-white">
          View Profile
        </Link>
      </article>
    );
  }

  useEffect(loadCompanies, []);

  if (loading) {
    return <div className="p-6">Loading companies...</div>;
  }

  if (error) {
    return <div role="alert" className="p-6">Could not load companies.</div>;
  }

  return (
    <main className="max-w-6xl p-6">
      <header className="mb-8">
        {/* <h1 className="text-3xl font-bold text-[#1a1a2e]">Browse Companies</h1> */}
        <p className="mt-2 text-sm text-gray-500">Discover companies and view their profiles.</p>
      </header>

      {companies.length === 0 ? (
        <p className="text-gray-500">No companies are available yet.</p>
      ) : (
        <>
          <section className="space-y-4">
            {companies.map(renderCompany)}
          </section>

          <div className="mt-8 flex justify-center">
            {page && <PaginationComponent page={page} onSearch={changePage} />}
          </div>
        </>
      )}
    </main>
  );
}
