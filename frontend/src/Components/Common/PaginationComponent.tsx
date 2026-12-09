import type { Page } from '../../Services/Types';
import Pagination from '@mui/material/Pagination';

export default function PaginationComponent({page, onSearch}:{page:Page , onSearch: (query: { page: number }) => void}) {
  	const { currentPage, totalPages } = page;

	if (totalPages <= 1) 
		return null;

	return (
		<Pagination 
			count={totalPages} 
			shape="rounded"
			page={currentPage + 1}
			onChange={(_, newPageNumber) => onSearch({page: newPageNumber - 1})}
			sx={{
				'.Mui-selected': {
				backgroundColor: 'var(--hp-action) !important',
				color: '#ffffff',
				fontWeight: 700,
				},
				'.MuiPaginationItem-root': { fontFamily: 'inherit', fontSize: '0.875rem' },
			}}
			/>
	);
}
