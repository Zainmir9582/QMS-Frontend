import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import DialogTitle from '@mui/material/DialogTitle';

export default function SucessDialog({
	open,
	title,
	message,
	handleClose,
	buttonText,
}: {
	open: boolean;
	title: string;
	message: string;
	buttonText: string;
	handleClose: () => void;
}) {
	return (
		<Dialog open={open} onClose={handleClose}>
			<DialogTitle>{title}</DialogTitle>
			<DialogContent>{message}</DialogContent>
			<DialogActions>
				<Button className="btn-primary" onClick={handleClose}>
					{buttonText}
				</Button>
			</DialogActions>
		</Dialog>
	);
}
