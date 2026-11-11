import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PaginationComponent from '../../Components/Common/PaginationComponent';
import { getAllCompanies } from '../../Services/CompanyService';
import defaultCompanyImage from '../../assets/default-workplace.svg';

export default function CompaniesPage() {

  /*
  we pass empty array to usestate because we want to store 
  array of companies records and the default is empty
  */
  const [companies, setCompanies] = useState([]);



  /*
  we need this component to store the page data 
  because we need to know how many pages are there 
  and what is the current page and what is the total number of 
  companies and also to show the pagination component
  */
  const [page, setPage] = useState(null);


  const [loading, setLoading] = useState(true);


  const [error, setError] = useState(false);
  const [input, setInput] = useState('');
  const [activeName, setActiveName] = useState('');


  /*
  
  we add number 0 to the pageNumber 
  parameter because we want to fetch the first page of 
  companies when the component is mounted and we can change it later 
  when we click on the pagination component
  
  */
 
  async function fetchCompanies(pageNumber = 0, name = '') {
    setLoading(true);
    setError(false);

    try {
      const response = await getAllCompanies({
        page: pageNumber,
        size: 10,
        name,
      });

      /*
          store the companies data in the state and also store the page data in the state to show the pagination component
      */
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

  function handleSearch(event) {
    event.preventDefault();
    const name = input.trim();
    setActiveName(name);
    fetchCompanies(0, name);
  }

  function changePage({ page }) {
    fetchCompanies(page, activeName);
  }

  function renderCompany(company) {
    return (
      <article key={company.id} className="flex h-full flex-col gap-4 border border-gray-200 bg-white p-6 shadow-sm">
        <img
          src={company.logoUrl || defaultCompanyImage}
          alt={company.name}
          className="h-20 w-20 shrink-0 border border-gray-100 object-cover"
        />

        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-bold text-[#1a1a2e]">{company.name}</h2>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
            <span>{company.industry || 'Industry not specified'}</span>
            <span>{company.employees || 'Company size not specified'}</span>
          </div>
          <p className="mt-3 line-clamp-3 text-sm text-gray-600">{company.description || 'No company description yet.'}</p>
        </div>

        <Link to={`/companies/${company.id}`} className="mt-auto bg-[#FF8C42] px-5 py-2 text-center text-sm font-bold text-white">
          View Profile
        </Link>
      </article>
    );
  }

  useEffect(loadCompanies, []);

  return (
    <main className="max-w-6xl p-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-[#1a1a2e]">Browse Companies</h1>
        <p className="mt-2 text-sm text-gray-500">Discover companies and view their profiles.</p>
        <form onSubmit={handleSearch} className="mt-4 flex gap-2">
          <input type="search" aria-label="Company name" placeholder="Search by company name"
            value={input} onChange={(event) => setInput(event.target.value)}
            className="min-w-0 flex-1 border border-gray-300 px-3 py-2" />
          <button type="submit" disabled={loading} className="bg-[#FF8C42] px-5 py-2 font-bold text-white">
            Search
          </button>
        </form>
      </header>

      {loading && <p>Loading companies...</p>}
      {error && <p>Could not load companies.</p>}
      {!loading && !error && (companies.length === 0 ?
        (<p className="text-gray-500">{activeName ? 'No matching companies.' : 'No companies are available yet.'}</p>) :
        (<> <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {companies.map(renderCompany)}
        </section>

          <div className="mt-8 flex justify-center">
            {page && <PaginationComponent page={page} onSearch={changePage} />}
          </div>
        </>
        ))}
    </main>
  );
}
