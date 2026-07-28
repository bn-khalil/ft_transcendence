import type { Page, searchQueries } from '../../Services/Types';
import Pagination from '@mui/material/Pagination';

export default function PaginationComponent({page, search}:{page:Page, search:searchQueries | undefined}) {
  	const { currentPage, totalPages } = page;

	if (totalPages <= 1) 
		return null;

	return (
		<Pagination 
			count={totalPages} 
			shape="rounded"
			page={currentPage + 1}
			onChange={(_, newPageNumber) => search && (search.page = newPageNumber)}
			sx={{
				'.Mui-selected': {
				backgroundColor: '#f97316 !important',
				color: '#ffffff',
				fontWeight: 'bold',
				borderRadius: '0px'
				},
			}}
			/>
	);
}