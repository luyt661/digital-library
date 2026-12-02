import { useEffect, useRef, useState } from 'react';
import {
    BadgeCheck,
    CalendarDays,
    Camera,
    CircleUserRound,
    LoaderCircle,
    Mail,
    Pencil,
    Phone,
    Save,
    ShieldCheck,
    UserRound,
    X,
    Lock,
    KeyRound,
    Bell,
} from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';
import {
    getMemberProfile,
    resolveAvatarUrl,
    updateMemberProfile,
    uploadMemberAvatar,
    changePassword,
    getNotificationPreferences,
    updateNotificationPreferences,
} from '@/api/memberProfileApi';

const EMPTY_FORM = {
    fullName: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
};

const displayValue = (value) => {
    if (value === null || value === undefined || value === '') {
        return 'Not provided';
    }
    return value;
};

const formatDate = (value) => {
    if (!value) return 'Not provided';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat('en', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(date);
};

const toForm = (profile) => ({
    fullName: profile?.fullName || '',
    phone: profile?.phone || '',
    dateOfBirth: profile?.dateOfBirth || '',
    gender: profile?.gender || '',
});

const apiErrorMessage = (error, fallback) =>
    error.response?.data?.message || fallback;

function DetailRow({ icon: Icon, label, value }) {
    return (
        <div className="grid grid-cols-[36px_minmax(0,1fr)] gap-3 py-4 border-b border-border last:border-b-0">
            <div className="w-9 h-9 flex items-center justify-center rounded-md bg-muted text-primary">
                <Icon size={17} aria-hidden="true" />
            </div>
            <div className="min-w-0">
                <dt className="text-xs font-semibold text-muted-foreground">{label}</dt>
                <dd className="mt-1 text-sm font-medium text-foreground break-words">
                    {displayValue(value)}
                </dd>
            </div>
        </div>
    );
}

function FormField({ id, label, children }) {
    return (
        <div>
            <label htmlFor={id} className="block text-xs font-semibold text-muted-foreground mb-2">
                {label}
            </label>
            {children}
        </div>
    );
}

export default function MemberProfile() {
    const { user, role, updateUser } = useAuth();
    const fileInputRef = useRef(null);
    const [profile, setProfile] = useState(user);
    const [form, setForm] = useState(() => toForm(user) || EMPTY_FORM);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [avatarFailed, setAvatarFailed] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [changingPassword, setChangingPassword] = useState(false);
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');

    const [notifPrefs, setNotifPrefs] = useState({
        inAppEnabled: true,
        emailEnabled: true,
    });
    const [savingPrefs, setSavingPrefs] = useState(false);
    const [prefsSuccess, setPrefsSuccess] = useState('');

    const handleToggleNotifPref = async (key) => {
        const memberId = profile?.memberId || user?.memberId;
        const nextPrefs = {
            ...notifPrefs,
            [key]: !notifPrefs[key],
        };
        setNotifPrefs(nextPrefs);
        setPrefsSuccess('');
        if (!memberId) return;
        try {
            setSavingPrefs(true);
            await updateNotificationPreferences(memberId, {
                memberId,
                ...nextPrefs,
            });
            setPrefsSuccess('Cập nhật cài đặt thông báo thành công!');
            setTimeout(() => setPrefsSuccess(''), 3000);
        } catch (err) {
            console.error('Failed to update notification preferences:', err);
        } finally {
            setSavingPrefs(false);
        }
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordForm(prev => ({ ...prev, [name]: value }));
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setPasswordError('');
        setPasswordSuccess('');

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setPasswordError('Mật khẩu xác nhận không khớp');
            return;
        }

        if (passwordForm.newPassword.length < 6) {
            setPasswordError('Mật khẩu mới phải có ít nhất 6 ký tự');
            return;
        }

        try {
            setChangingPassword(true);
            await changePassword({
                currentPassword: passwordForm.currentPassword,
                newPassword: passwordForm.newPassword,
            });
            setPasswordSuccess('Đổi mật khẩu thành công!');
            setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err) {
            setPasswordError(apiErrorMessage(err, 'Đổi mật khẩu thất bại. Vui lòng kiểm tra lại mật khẩu hiện tại.'));
        } finally {
            setChangingPassword(false);
        }
    };

    const applyProfile = (nextProfile) => {
        setProfile(nextProfile);
        setForm(toForm(nextProfile));
        updateUser(nextProfile);
    };

    const loadProfile = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await getMemberProfile();
            applyProfile(response.data);
        } catch (requestError) {
            setError(apiErrorMessage(requestError, 'Could not load your profile.'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;
        getMemberProfile()
            .then((response) => {
                if (!active) return;
                setProfile(response.data);
                setForm(toForm(response.data));
                updateUser(response.data);
                if (response.data?.memberId) {
                    getNotificationPreferences(response.data.memberId)
                        .then((prefRes) => {
                            if (active && prefRes?.data) {
                                setNotifPrefs({
                                    inAppEnabled: prefRes.data.inAppEnabled ?? true,
                                    emailEnabled: prefRes.data.emailEnabled ?? true,
                                });
                            }
                        })
                        .catch(() => {});
                }
            })
            .catch((requestError) => {
                if (active) {
                    setError(apiErrorMessage(requestError, 'Could not load your profile.'));
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [updateUser]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
    };

    const handleCancel = () => {
        setForm(toForm(profile));
        setEditing(false);
        setError('');
        setSuccess('');
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError('');
        setSuccess('');
        try {
            const response = await updateMemberProfile({
                fullName: form.fullName.trim(),
                phone: form.phone.trim(),
                dateOfBirth: form.dateOfBirth || null,
                gender: form.gender,
            });
            applyProfile(response.data);
            setEditing(false);
            setSuccess('Profile updated successfully.');
        } catch (requestError) {
            setError(apiErrorMessage(requestError, 'Could not update your profile.'));
        } finally {
            setSaving(false);
        }
    };

    const handleAvatarChange = async (event) => {
        const [file] = event.target.files;
        event.target.value = '';
        if (!file) return;
        if (!['image/jpeg', 'image/png'].includes(file.type)) {
            setError('Choose a JPEG or PNG image.');
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setError('Profile image must not exceed 5 MB.');
            return;
        }

        setUploading(true);
        setError('');
        setSuccess('');
        try {
            const response = await uploadMemberAvatar(file);
            applyProfile(response.data);
            setSuccess('Profile image updated successfully.');
        } catch (requestError) {
            setError(apiErrorMessage(requestError, 'Could not update your profile image.'));
        } finally {
            setUploading(false);
        }
    };

    const displayName = profile?.fullName || profile?.email || 'Library Member';
    const initial = displayName[0]?.toUpperCase() || 'M';
    const avatarUrl = resolveAvatarUrl(profile?.avatarUrl);

    useEffect(() => {
        setAvatarFailed(false);
    }, [avatarUrl]);

    const inputClass =
        'w-full h-11 px-3 rounded-md border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring';

    if (loading) {
        return (
            <div className="min-h-[480px] flex items-center justify-center">
                <LoaderCircle className="w-8 h-8 animate-spin text-primary" aria-label="Loading profile" />
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-12 py-8 lg:py-12">
            <header className="mb-8">
                <div>
                    <p className="text-sm font-semibold text-primary">Account</p>
                    <h1 className="mt-1 text-3xl font-bold font-serif text-foreground">
                        Member Profile
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Personal details and library membership information.
                    </p>
                </div>
            </header>

            {(error || success) && (
                <div
                    className={`mb-6 px-4 py-3 rounded-md border text-sm font-medium ${
                        error
                            ? 'border-destructive/30 bg-destructive/5 text-destructive'
                            : 'border-green-700/20 bg-green-700/5 text-green-800'
                    }`}
                    role="status"
                >
                    {error || success}
                    {error && !profile && (
                        <button type="button" onClick={loadProfile} className="ml-2 underline font-bold">
                            Try again
                        </button>
                    )}
                </div>
            )}

            <div className="grid lg:grid-cols-[280px_minmax(0,1fr)] gap-6">
                <aside className="h-fit bg-card border border-border rounded-lg p-6">
                    <div className="flex flex-col items-center text-center">
                        <div className="relative">
                            <div className="w-24 h-24 rounded-full border border-border bg-muted overflow-hidden flex items-center justify-center text-3xl font-bold text-primary">
                                <span aria-hidden="true">{initial}</span>
                                {avatarUrl && !avatarFailed && (
                                    <img
                                        src={avatarUrl}
                                        alt=""
                                        onError={() => setAvatarFailed(true)}
                                        className="absolute inset-0 w-full h-full object-cover"
                                    />
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={uploading}
                                title="Change profile image"
                                aria-label="Change profile image"
                                className="absolute -left-5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full border-2 border-card bg-primary text-primary-foreground flex items-center justify-center hover:opacity-90 disabled:opacity-60"
                            >
                                {uploading ? (
                                    <LoaderCircle size={17} className="animate-spin" />
                                ) : (
                                    <Camera size={17} />
                                )}
                            </button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/jpeg,image/png"
                                onChange={handleAvatarChange}
                                className="hidden"
                            />
                        </div>
                        <h2 className="mt-4 text-lg font-bold text-foreground break-words max-w-full">
                            {displayName}
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground break-all">
                            {profile?.email}
                        </p>
                        <span className="mt-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-primary/10 text-primary text-xs font-bold">
                            <BadgeCheck size={14} aria-hidden="true" />
                            {role || profile?.role}
                        </span>
                    </div>

                    <div className="mt-6 pt-5 border-t border-border space-y-3">
                        <div className="flex items-center justify-between gap-3 text-sm">
                            <span className="text-muted-foreground">Status</span>
                            <span className="font-semibold text-foreground">
                                {displayValue(profile?.status)}
                            </span>
                        </div>
                        <div className="flex items-center justify-between gap-3 text-sm">
                            <span className="text-muted-foreground">Loan limit</span>
                            <span className="font-semibold text-foreground">
                                {displayValue(profile?.maxActiveLoans)}
                            </span>
                        </div>
                    </div>
                </aside>

                <div className="space-y-6">
                    <section className="bg-card border border-border rounded-lg">
                        <div className="px-5 sm:px-6 py-5 border-b border-border flex items-start justify-between gap-4">
                            <div>
                                <h2 className="text-lg font-bold text-foreground">
                                    Personal information
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Contact and identity details associated with this account.
                                </p>
                            </div>
                            {!editing && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditing(true);
                                        setError('');
                                        setSuccess('');
                                    }}
                                    className="h-10 px-4 shrink-0 inline-flex items-center justify-center gap-2 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90"
                                >
                                    <Pencil size={16} aria-hidden="true" />
                                    <span className="hidden sm:inline">Edit profile</span>
                                    <span className="sm:hidden">Edit</span>
                                </button>
                            )}
                        </div>

                        {editing ? (
                            <form onSubmit={handleSubmit} className="p-5 sm:p-6">
                                <div className="grid sm:grid-cols-2 gap-5">
                                    <FormField id="fullName" label="Full name">
                                        <input
                                            id="fullName"
                                            name="fullName"
                                            value={form.fullName}
                                            onChange={handleChange}
                                            minLength={2}
                                            maxLength={100}
                                            required
                                            className={inputClass}
                                        />
                                    </FormField>
                                    <FormField id="phone" label="Phone number">
                                        <input
                                            id="phone"
                                            name="phone"
                                            type="tel"
                                            value={form.phone}
                                            onChange={handleChange}
                                            maxLength={30}
                                            placeholder="+84 912 345 678"
                                            className={inputClass}
                                        />
                                    </FormField>
                                    <FormField id="dateOfBirth" label="Date of birth">
                                        <input
                                            id="dateOfBirth"
                                            name="dateOfBirth"
                                            type="date"
                                            value={form.dateOfBirth}
                                            onChange={handleChange}
                                            max={new Date().toISOString().split('T')[0]}
                                            className={inputClass}
                                        />
                                    </FormField>
                                    <FormField id="gender" label="Gender">
                                        <select
                                            id="gender"
                                            name="gender"
                                            value={form.gender}
                                            onChange={handleChange}
                                            className={inputClass}
                                        >
                                            <option value="">Prefer not to specify</option>
                                            <option value="MALE">Male</option>
                                            <option value="FEMALE">Female</option>
                                            <option value="OTHER">Other</option>
                                            <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
                                        </select>
                                    </FormField>
                                </div>
                                <div className="mt-6 pt-5 border-t border-border flex justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={handleCancel}
                                        disabled={saving}
                                        className="h-10 px-4 inline-flex items-center gap-2 rounded-md border border-border text-sm font-semibold hover:bg-muted"
                                    >
                                        <X size={16} aria-hidden="true" />
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="h-10 px-4 inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-60"
                                    >
                                        {saving ? (
                                            <LoaderCircle size={16} className="animate-spin" />
                                        ) : (
                                            <Save size={16} aria-hidden="true" />
                                        )}
                                        Save changes
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <dl className="px-5 sm:px-6 grid md:grid-cols-2 md:gap-x-8">
                                <DetailRow icon={UserRound} label="Full name" value={profile?.fullName} />
                                <DetailRow icon={Phone} label="Phone number" value={profile?.phone} />
                                <DetailRow
                                    icon={CalendarDays}
                                    label="Date of birth"
                                    value={formatDate(profile?.dateOfBirth)}
                                />
                                <DetailRow icon={CircleUserRound} label="Gender" value={profile?.gender} />
                            </dl>
                        )}
                    </section>

                    <section className="bg-card border border-border rounded-lg">
                        <div className="px-5 sm:px-6 py-5 border-b border-border">
                            <h2 className="text-lg font-bold text-foreground">
                                Membership information
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Account identifiers and library access details.
                            </p>
                        </div>
                        <dl className="px-5 sm:px-6 grid md:grid-cols-2 md:gap-x-8">
                            <DetailRow icon={Mail} label="Email address" value={profile?.email} />
                            <DetailRow
                                icon={BadgeCheck}
                                label="Membership number"
                                value={profile?.membershipNumber}
                            />
                            <DetailRow
                                icon={ShieldCheck}
                                label="Account role"
                                value={role || profile?.role}
                            />
                            <DetailRow
                                icon={CalendarDays}
                                label="Member since"
                                value={formatDate(profile?.joinedAt)}
                            />
                        </dl>
                    </section>

                    <section className="bg-card border border-border rounded-lg">
                        <div className="px-5 sm:px-6 py-5 border-b border-border flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                                    <KeyRound className="w-5 h-5 text-primary" />
                                    Security & Password
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Change your password to keep your account secure.
                                </p>
                            </div>
                        </div>

                        <form onSubmit={handlePasswordSubmit} className="p-5 sm:p-6 space-y-4">
                            {passwordError && (
                                <div className="p-3 text-sm bg-destructive/10 border border-destructive/20 text-destructive rounded-md">
                                    {passwordError}
                                </div>
                            )}
                            {passwordSuccess && (
                                <div className="p-3 text-sm bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-md">
                                    {passwordSuccess}
                                </div>
                            )}

                            <div className="grid md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-muted-foreground mb-1">
                                        Current Password
                                    </label>
                                    <input
                                        type="password"
                                        name="currentPassword"
                                        value={passwordForm.currentPassword}
                                        onChange={handlePasswordChange}
                                        className={inputClass}
                                        placeholder="••••••••"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-muted-foreground mb-1">
                                        New Password
                                    </label>
                                    <input
                                        type="password"
                                        name="newPassword"
                                        value={passwordForm.newPassword}
                                        onChange={handlePasswordChange}
                                        className={inputClass}
                                        placeholder="Min. 6 characters"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-muted-foreground mb-1">
                                        Confirm New Password
                                    </label>
                                    <input
                                        type="password"
                                        name="confirmPassword"
                                        value={passwordForm.confirmPassword}
                                        onChange={handlePasswordChange}
                                        className={inputClass}
                                        placeholder="Repeat new password"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end pt-3">
                                <button
                                    type="submit"
                                    disabled={changingPassword}
                                    className="h-10 px-5 inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
                                >
                                    {changingPassword ? (
                                        <LoaderCircle size={16} className="animate-spin" />
                                    ) : (
                                        <Lock size={16} aria-hidden="true" />
                                    )}
                                    Update Password
                                </button>
                            </div>
                        </form>
                    </section>

                    <section className="bg-card border border-border rounded-lg">
                        <div className="px-5 sm:px-6 py-5 border-b border-border flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                                    <Bell className="w-5 h-5 text-primary" />
                                    Notification Preferences
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Manage how you receive alerts for due dates, overdue fines, and reservations.
                                </p>
                            </div>
                        </div>

                        <div className="p-5 sm:p-6 space-y-4">
                            {prefsSuccess && (
                                <div className="p-3 text-sm bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-md">
                                    {prefsSuccess}
                                </div>
                            )}

                            <div className="flex items-center justify-between py-3 border-b border-border">
                                <div className="pr-4">
                                    <h3 className="text-sm font-bold text-foreground">In-App Notifications</h3>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        Hiển thị thông báo trực tiếp trên chuông thông báo hệ thống (sách đến hạn, sách đặt trước sẵn sàng nhận).
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    disabled={savingPrefs}
                                    onClick={() => handleToggleNotifPref('inAppEnabled')}
                                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                                        notifPrefs.inAppEnabled ? 'bg-primary' : 'bg-muted'
                                    }`}
                                    role="switch"
                                    aria-checked={notifPrefs.inAppEnabled}
                                >
                                    <span
                                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                            notifPrefs.inAppEnabled ? 'translate-x-5' : 'translate-x-0'
                                        }`}
                                    />
                                </button>
                            </div>

                            <div className="flex items-center justify-between py-3">
                                <div className="pr-4">
                                    <h3 className="text-sm font-bold text-foreground">Email & Push Alerts</h3>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        Nhận cảnh báo tự động qua Email và Push Notification khi sách sắp quá hạn hoặc phát sinh phí phạt.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    disabled={savingPrefs}
                                    onClick={() => handleToggleNotifPref('emailEnabled')}
                                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                                        notifPrefs.emailEnabled ? 'bg-primary' : 'bg-muted'
                                    }`}
                                    role="switch"
                                    aria-checked={notifPrefs.emailEnabled}
                                >
                                    <span
                                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                            notifPrefs.emailEnabled ? 'translate-x-5' : 'translate-x-0'
                                        }`}
                                    />
                                </button>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
