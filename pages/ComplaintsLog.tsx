
import React, { useState, useMemo, useEffect } from 'react';
import { Complaint, User, ComplaintStatus, Product, UserRole, ComplaintPriority, Customer, SystemSettings } from '../types';
import { ChevronDownIcon, FilterIcon, PlusIcon, TableIcon, KanbanIcon, CloseIcon } from '../components/icons';
import ComplaintModal from '../components/ComplaintModal';
import StatusBadge from '../components/StatusBadge';
import KanbanBoard from '../components/KanbanBoard';
import ComplaintDetailModal from '../components/ComplaintDetailModal';
import ImageLightbox from '../components/ImageLightbox';
import SearchableSelect from '../components/SearchableSelect';


interface ComplaintsLogProps {
  complaints: Complaint[];
  users: User[];
  customers: Customer[];
  products: Product[];
  currentUser: User;
  showNotification: (message: string, type?: 'success' | 'error' | 'info') => void;
  logUserAction: (details: string) => void;
  onTriggerNotification: (complaint: Complaint, trigger: 'URGENT_NEW' | 'ESCALATION') => void;
  initialFilters?: { 
    status?: ComplaintStatus | ComplaintStatus[];
    dateOpened?: string;
    dateClosed?: string;
  } | null;
  onFiltersApplied?: () => void;
  onViewCustomer: (customerId: string) => void;
  systemSettings: SystemSettings;
}

// Modal for user input to replace window.prompt
const ActionInputModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (text: string) => void;
  title: string;
  prompt: string;
}> = ({ isOpen, onClose, onSubmit, title, prompt }) => {
  const [inputText, setInputText] = useState('');

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (inputText.trim()) {
      onSubmit(inputText);
      setInputText('');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[60]">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">{title}</h2>
        <p className="text-text-secondary mb-4">{prompt}</p>
        <textarea
          rows={3}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary"
          autoFocus
        />
        <div className="mt-6 flex justify-end space-x-2 space-x-reverse">
          <button onClick={() => { setInputText(''); onClose(); }} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">
            إلغاء
          </button>
          <button onClick={handleSubmit} className="px-4 py-2 bg-primary text-white rounded-md hover:bg-blue-800">
            تأكيد
          </button>
        </div>
      </div>
    </div>
  );
};


const ComplaintsLog: React.FC<ComplaintsLogProps> = ({ complaints, users, customers, products, currentUser, showNotification, logUserAction, onTriggerNotification, initialFilters, onFiltersApplied, onViewCustomer, systemSettings }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table');
  const [filters, setFilters] = useState<{
    status: ComplaintStatus | '' | ComplaintStatus[];
    assignedTo: string;
    type: string;
    dateOpened: string;
    dateClosed: string;
  }>({
    status: '',
    assignedTo: '',
    type: '',
    dateOpened: '',
    dateClosed: '',
  });
  const [expandedComplaintId, setExpandedComplaintId] = useState<string | null>(null);
  const [viewingComplaint, setViewingComplaint] = useState<Complaint | null>(null);
  const [actionInput, setActionInput] = useState<{
    complaintId: string;
    newStatus: ComplaintStatus;
    logMessageTemplate: string;
    title: string;
    prompt: string;
  } | null>(null);
  const [lightboxImageUrl, setLightboxImageUrl] = useState<string | null>(null);

  useEffect(() => {
    if (initialFilters && onFiltersApplied) {
        setFilters({ 
            status: initialFilters.status || '',
            assignedTo: '',
            type: '',
            dateOpened: initialFilters.dateOpened || '',
            dateClosed: initialFilters.dateClosed || '',
        });
        onFiltersApplied();
    }
  }, [initialFilters, onFiltersApplied]);

  const handleFilterChange = (name: string, value: string) => {
    setFilters({ ...filters, [name]: value });
  };
  
  const filteredComplaints = useMemo(() => {
    return complaints.filter(c => {
      const statusFilter = filters.status;
      let statusMatch = true;
      if (statusFilter && statusFilter.length > 0) {
          if (Array.isArray(statusFilter)) {
              statusMatch = statusFilter.includes(c.status);
          } else {
              statusMatch = c.status === statusFilter;
          }
      }

      return statusMatch &&
             (filters.assignedTo ? c.assignedTo === filters.assignedTo : true) &&
             (filters.type ? c.type === filters.type : true) &&
             (filters.dateOpened ? c.dateOpened.startsWith(filters.dateOpened) : true) &&
             (filters.dateClosed ? c.dateClosed?.startsWith(filters.dateClosed) : true);
    }).sort((a, b) => new Date(b.dateOpened).getTime() - new Date(a.dateOpened).getTime());
  }, [complaints, filters]);


  const handleSaveComplaint = async (complaint: Complaint) => {
    try {
        await window.electron.complaint.create(complaint);
        showNotification(`تم تسجيل الشكوى #${complaint.complaintId} بنجاح.`, 'success');
        if (complaint.priority === ComplaintPriority.Urgent) {
            onTriggerNotification(complaint, 'URGENT_NEW');
        }
        logUserAction(`تسجيل شكوى جديدة #${complaint.complaintId} للعميل ${complaint.customerName}.`);
    } catch (e: any) {
        showNotification(e.message || 'فشل تسجيل الشكوى', 'error');
    }
  };
  
  const handleAction = async (complaintId: string, newStatus: ComplaintStatus, logAction: string) => {
    const complaintToUpdate = complaints.find(c => c.complaintId === complaintId);
    if (!complaintToUpdate) return;

    if (newStatus === ComplaintStatus.Escalated && complaintToUpdate.status !== ComplaintStatus.Escalated) {
        onTriggerNotification({ ...complaintToUpdate, status: newStatus }, 'ESCALATION');
    }

    const now = new Date().toISOString();
    const newLogEntry = {
        user: currentUser?.name || 'Unknown Staff',
        date: now,
        action: logAction,
    };
    
    let assignedTo = complaintToUpdate.assignedTo;
    if (complaintToUpdate.status === ComplaintStatus.Open) {
        assignedTo = currentUser?.id;
    }

    const updatedComplaint: Partial<Complaint> = {
        status: newStatus,
        assignedTo,
        dateClosed: newStatus === ComplaintStatus.Resolved ? now : complaintToUpdate.dateClosed,
        log: [...complaintToUpdate.log, newLogEntry],
    };
    
    try {
        await window.electron.complaint.update(complaintId, { ...updatedComplaint, version: complaintToUpdate.version });
        showNotification(`تم تحديث حالة الشكوى #${complaintToUpdate.complaintId} إلى "${newStatus}".`, 'success');
        logUserAction(`تحديث حالة الشكوى #${complaintId} إلى "${newStatus}".`);
    } catch(e: any) {
        showNotification(e.message || 'فشل تحديث الشكوى', 'error');
    }
  };

  const handleOpenActionInput = (complaintId: string, newStatus: ComplaintStatus, logMessageTemplate: string, title: string, prompt: string) => {
    setActionInput({ complaintId, newStatus, logMessageTemplate, title, prompt });
  };

  const handleConfirmActionInput = (note: string) => {
    if (actionInput) {
      const logAction = actionInput.logMessageTemplate.replace('%s', note);
      handleAction(actionInput.complaintId, actionInput.newStatus, logAction);
      setActionInput(null);
    }
  };
  
  const handleAddLogEntry = async (complaintId: string, note: string) => {
    if (!note.trim()) return;
    const complaintToUpdate = complaints.find(c => c.complaintId === complaintId);
    if (!complaintToUpdate) return;

    const now = new Date().toISOString();
    const newLogEntry = {
      user: currentUser?.name || 'Unknown Staff',
      date: now,
      action: note,
    };
    
    const updatedComplaint: Partial<Complaint> = {
        log: [...complaintToUpdate.log, newLogEntry],
    };
    
    try {
        await window.electron.complaint.update(complaintId, { ...updatedComplaint, version: complaintToUpdate.version });
        showNotification(`تم إضافة ملاحظة للشكوى #${complaintId}.`, 'success');
        logUserAction(`إضافة ملاحظة "${note}" للشكوى #${complaintId}.`);
    } catch (e: any) {
        showNotification(e.message || 'فشل إضافة الملاحظة', 'error');
    }
  };

  const canEscalate = ([UserRole.TeamLeader, UserRole.GeneralManager] as UserRole[]).includes(currentUser.role);
  const canDoAdminResolve = ([UserRole.GeneralManager, UserRole.AccountsManager] as UserRole[]).includes(currentUser.role);

  const renderComplaintActions = (complaint: Complaint) => {
    if (currentUser.role === UserRole.Moderator) {
      return <span className="text-xs text-gray-500">عرض فقط</span>;
    }

    const isAssignedToCurrentUser = complaint.assignedTo === currentUser?.id;
    
    if (complaint.status !== ComplaintStatus.Open && !isAssignedToCurrentUser && complaint.assignedTo) {
        if (!(complaint.status === ComplaintStatus.Escalated && canDoAdminResolve)) {
            return <span className="text-xs text-gray-500">معينة لموظف آخر</span>;
        }
    }

    switch (complaint.status) {
        case ComplaintStatus.Open:
            return (
                <button 
                    onClick={() => handleAction(complaint.complaintId, ComplaintStatus.InProgress, 'استلم الشكوى وبدأ المراجعة.')} 
                    className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded hover:bg-green-200"
                >
                    استلام وبدء المراجعة
                </button>
            );
        case ComplaintStatus.InProgress:
            return (
                <div className="flex items-center space-x-2 space-x-reverse">
                    <button onClick={() => handleOpenActionInput(complaint.complaintId, ComplaintStatus.PendingCustomer, 'تم اقتراح الحل: %s', 'اقتراح حل', 'اكتب الحل المقترح للعميل.')} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded hover:bg-blue-200">اقتراح حل</button>
                    {canEscalate && <button onClick={() => handleAction(complaint.complaintId, ComplaintStatus.Escalated, 'تم تصعيد الشكوى.')} className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded hover:bg-red-200">تصعيد</button>}
                </div>
            );
        case ComplaintStatus.PendingCustomer:
            return (
                 <div className="flex items-center space-x-2 space-x-reverse">
                    <button onClick={() => handleOpenActionInput(complaint.complaintId, ComplaintStatus.Resolved, 'وافق العميل على الحل. تم الحل: %s', 'تأكيد موافقة العميل', 'أضف ملاحظات الإغلاق النهائية.')} className="text-xs bg-accent text-white px-2 py-1 rounded hover:bg-green-700">العميل وافق (حل)</button>
                    <button onClick={() => handleAction(complaint.complaintId, ComplaintStatus.InProgress, 'رفض العميل الحل، إعادة المراجعة.')} className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded hover:bg-yellow-200">العميل رفض (إعادة)</button>
                </div>
            );
        case ComplaintStatus.Escalated:
            return(
                canDoAdminResolve ?
                <button onClick={() => handleOpenActionInput(complaint.complaintId, ComplaintStatus.Resolved, 'تم الحل من قبل المدير: %s', 'حل إداري', 'أدخل قرار الحل النهائي كمدير.')} className="text-xs bg-danger text-white px-2 py-1 rounded hover:bg-red-700">حل إداري</button>
                : <span className="text-xs text-gray-500">في انتظار قرار المدير</span>
            );
        case ComplaintStatus.Resolved:
            return <span className="text-xs text-green-600 font-semibold">مكتملة</span>;
        default:
            return null;
    }
  }

  // Update viewingComplaint when the original complaint in the list is updated
  useEffect(() => {
    if (viewingComplaint) {
      const updatedComplaintInList = complaints.find(c => c.complaintId === viewingComplaint.complaintId);
      if (updatedComplaintInList) {
        setViewingComplaint(updatedComplaintInList);
      }
    }
  }, [complaints, viewingComplaint]);

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
        <h1 className="text-3xl font-bold text-text-primary">سجل الشكاوى</h1>
        <div className="flex items-center space-x-2 space-x-reverse self-end md:self-auto">
            <div className="bg-gray-200 p-1 rounded-lg flex">
                <button onClick={() => setViewMode('table')} className={`px-3 py-1 text-sm rounded-md ${viewMode === 'table' ? 'bg-white shadow' : ''}`}>
                    <TableIcon className="w-5 h-5" />
                </button>
                <button onClick={() => setViewMode('kanban')} className={`px-3 py-1 text-sm rounded-md ${viewMode === 'kanban' ? 'bg-white shadow' : ''}`}>
                    <KanbanIcon className="w-5 h-5" />
                </button>
            </div>
            <button onClick={() => setIsModalOpen(true)} className="flex items-center bg-primary text-white px-4 py-2 rounded-lg shadow-md hover:bg-blue-800 transition-colors">
              <PlusIcon className="w-5 h-5 ml-2" />
              <span>شكوى جديدة</span>
            </button>
        </div>
      </div>

      <div className="bg-surface p-4 rounded-lg shadow-md mb-6">
        <div className="flex items-center mb-2">
            <FilterIcon className="w-5 h-5 text-gray-500 ml-2" />
            <h3 className="font-semibold text-text-primary">فلاتر البحث</h3>
        </div>
        {Array.isArray(filters.status) && (
            <div className="mb-4 flex items-center gap-2 bg-yellow-50 p-2 rounded-md border border-yellow-200">
                <span className="text-sm font-semibold text-yellow-800">فلتر نشط: الشكاوى التي لم تحل بعد</span>
                <button 
                    onClick={() => handleFilterChange('status', '')}
                    className="text-yellow-600 hover:text-yellow-800 p-1"
                    aria-label="إزالة الفلتر"
                >
                    <CloseIcon className="w-4 h-4" />
                </button>
            </div>
        )}
        {filters.dateOpened && (
            <div className="mb-4 flex items-center gap-2 bg-yellow-50 p-2 rounded-md border border-yellow-200">
                <span className="text-sm font-semibold text-yellow-800">فلتر نشط: الشكاوى المسجلة بتاريخ {filters.dateOpened}</span>
                <button 
                    onClick={() => handleFilterChange('dateOpened', '')}
                    className="text-yellow-600 hover:text-yellow-800 p-1"
                    aria-label="إزالة الفلتر"
                >
                    <CloseIcon className="w-4 h-4" />
                </button>
            </div>
        )}
        {filters.dateClosed && (
            <div className="mb-4 flex items-center gap-2 bg-yellow-50 p-2 rounded-md border border-yellow-200">
                <span className="text-sm font-semibold text-yellow-800">فلتر نشط: الشكاوى التي تم حلها بتاريخ {filters.dateClosed}</span>
                <button 
                    onClick={() => handleFilterChange('dateClosed', '')}
                    className="text-yellow-600 hover:text-yellow-800 p-1"
                    aria-label="إزالة الفلتر"
                >
                    <CloseIcon className="w-4 h-4" />
                </button>
            </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <select name="status" value={Array.isArray(filters.status) ? '' : filters.status} onChange={(e) => handleFilterChange(e.target.name, e.target.value)} className="w-full p-2 border border-border rounded-md bg-table-header-bg focus:ring-primary focus:border-primary">
            <option value="">كل الحالات</option>
            {Object.values(ComplaintStatus).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <SearchableSelect
            options={[{value: '', label: 'كل الموظفين'}, ...users.map(u => ({ value: u.id, label: u.name }))]}
            value={filters.assignedTo}
            onChange={(value) => handleFilterChange('assignedTo', value)}
            placeholder="ابحث عن موظف..."
          />
          <SearchableSelect
            options={[{value: '', label: 'كل الأنواع'}, ...systemSettings.complaintTypes.map(t => ({ value: t, label: t }))]}
            value={filters.type}
            onChange={(value) => handleFilterChange('type', value)}
            placeholder="ابحث عن نوع الشكوى..."
          />
          <input type="date" name="dateOpened" value={filters.dateOpened} onChange={(e) => handleFilterChange(e.target.name, e.target.value)} className="w-full p-2 border border-border rounded-md bg-table-header-bg focus:ring-primary focus:border-primary" />
        </div>
      </div>

      {viewMode === 'table' ? (
        <div className="bg-surface rounded-lg shadow-md overflow-x-auto">
            <table className="w-full text-sm text-right text-gray-500">
            <thead className="text-xs text-table-header-text uppercase bg-table-header-bg">
                <tr>
                <th scope="col" className="px-6 py-3">رقم الشكوى</th>
                <th scope="col" className="px-6 py-3">العميل</th>
                <th scope="col" className="px-6 py-3">تاريخ الفتح</th>
                <th scope="col" className="px-6 py-3">الحالة</th>
                <th scope="col" className="px-6 py-3">الموظف المسؤول</th>
                <th scope="col" className="px-6 py-3">الإجراء المطلوب</th>
                <th scope="col" className="px-6 py-3 text-center">التفاصيل</th>
                </tr>
            </thead>
            <tbody>
                {filteredComplaints.map(c => (
                <React.Fragment key={c.complaintId}>
                    <tr className="bg-white border-b border-border hover:bg-background-muted">
                    <td className="px-6 py-4 font-medium text-gray-900">{c.complaintId}</td>
                    <td className="px-6 py-4">
                        <button onClick={() => onViewCustomer(c.customerId)} className="text-link hover:underline font-semibold">
                            {c.customerName}
                        </button>
                    </td>
                    <td className="px-6 py-4">{new Date(c.dateOpened).toLocaleDateString('ar-EG')}</td>
                    <td className="px-6 py-4"><StatusBadge status={c.status} /></td>
                    <td className="px-6 py-4">{users.find(u => u.id === c.assignedTo)?.name || 'غير معين'}</td>
                    <td className="px-6 py-4">
                       {renderComplaintActions(c)}
                    </td>
                    <td className="px-6 py-4 text-center">
                        <button 
                        onClick={() => setViewingComplaint(c)}
                        className="text-gray-500 hover:text-primary p-1"
                        aria-label="عرض التفاصيل"
                        >
                          <ChevronDownIcon className="w-5 h-5" />
                        </button>
                    </td>
                    </tr>
                </React.Fragment>
                ))}
            </tbody>
            </table>
            {filteredComplaints.length === 0 && <p className="text-center p-4">لا توجد شكاوى تطابق البحث.</p>}
        </div>
      ) : (
        <KanbanBoard
            complaints={filteredComplaints}
            users={users}
            onCardClick={setViewingComplaint}
            onViewCustomer={onViewCustomer}
        />
      )}

      <ImageLightbox imageUrl={lightboxImageUrl} onClose={() => setLightboxImageUrl(null)} />
      <ActionInputModal 
        isOpen={!!actionInput}
        onClose={() => setActionInput(null)}
        onSubmit={handleConfirmActionInput}
        title={actionInput?.title || ''}
        prompt={actionInput?.prompt || ''}
      />
      <ComplaintModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSaveComplaint} customers={customers} products={products} complaintTypes={systemSettings.complaintTypes} />
      <ComplaintDetailModal
        complaint={viewingComplaint}
        isOpen={!!viewingComplaint}
        onClose={() => setViewingComplaint(null)}
        onAddLog={handleAddLogEntry}
        onAction={handleAction}
        onActionWithInput={handleOpenActionInput}
        users={users}
        currentUser={currentUser}
        products={products}
        onViewCustomer={onViewCustomer}
      />
    </div>
  );
};

export default ComplaintsLog;
