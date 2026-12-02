import { Trash2 } from 'lucide-react'
import { deleteApplication } from '../../Services/ApplicationServices';
import { HttpStatusCode } from 'axios';
import { useMessage } from '../../context/MessageContext';
import { useNavigate } from 'react-router';

export function Cancel({applicationId}:{applicationId: string}) {
    const navigate = useNavigate();
    const {showMessage} = useMessage();

    const handleCancel = async (id: string | undefined) => {
        if (!id)
            return;
        try {
            const response = await deleteApplication(id);
            if (response && (response.status === HttpStatusCode.NoContent || response.status === HttpStatusCode.Ok))
                navigate("/@me/applications");
        } catch (error: any) {
        const errorMsg: string = error?.message || 'Failed to delete application. Please try again.'
            showMessage('error', errorMsg, "Failed Cancel Process")
        }
    }
  return (
        <div className="flex justify-end">
          <button
            onClick={()=>handleCancel(applicationId)}
            className="flex items-center font-bold gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-rose-500 text-sm hover:bg-rose-50 hover:border-rose-300 transition-all cursor-pointer"
          >
            <Trash2 className="w-4 h-4 capitalize font-bold" />
            Cancel application
          </button>
        </div>
  )
}

export default Cancel