import type { Page } from '../../Services/Types';
import Pagination from '@mui/material/Pagination';

export default function PaginationComponent({page, onSearch}:{page:Page , onSearch?:any}) {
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
				backgroundColor: '#f97316 !important',
				color: '#ffffff',
				fontWeight: 'bold',
				borderRadius: '0px'
				},
			}}
			/>
	);
}