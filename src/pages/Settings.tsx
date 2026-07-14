import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Lock, Bell, Palette, LogOut } from 'lucide-react';
import { Input, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useToast } from '@/contexts/ToastContext';
import { cn } from '@/lib/utils';

type SettingsTab = 'profile' | 'password' | 'notifications' | 'appearance';

export default function Settings() {
  const { user, updateProfile, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const [tab, setTab] = useState<SettingsTab>('profile');
  const [name, setName] = useState(user?.displayName || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [photoURL, setPhotoURL] = useState(user?.photoURL || '');
  const [socialLinks, setSocialLinks] = useState(user?.socialLinks || {});
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [prefs, setPrefs] = useState(user?.preferences || { emailNotifications: true, pushNotifications: true, newsletter: true });

  if (!user) return null;

  const handleSaveProfile = () => {
    if (!name.trim()) {
      error('Name cannot be empty');
      return;
    }
    updateProfile({ displayName: name, bio, photoURL, socialLinks });
    success('Profile updated');
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      error('Please fill in all fields');
      return;
    }
    if (newPassword !== confirmPassword) {
      error('Passwords do not match');
      return;
    }
    if (newPassword.length < 6) {
      error('Password must be at least 6 characters');
      return;
    }
    success('Password updated');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handlePrefChange = (key: keyof typeof prefs) => {
    const updated = { ...prefs, [key]: !prefs[key] };
    setPrefs(updated);
    updateProfile({ preferences: updated });
  };

  const tabs: { value: SettingsTab; label: string; Icon: typeof User }[] = [
    { value: 'profile', label: 'Profile', Icon: User },
    { value: 'password', label: 'Password', Icon: Lock },
    { value: 'notifications', label: 'Notifications', Icon: Bell },
    { value: 'appearance', label: 'Appearance', Icon: Palette },
  ];

  return (
    <div className="container-content py-8">
      <h1 className="text-3xl font-bold text-ink-900 dark:text-white mb-8">Settings</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <div className="lg:w-64 flex-shrink-0">
          <nav className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
            {tabs.map(({ value, label, Icon }) => (
              <button
                key={value}
                onClick={() => setTab(value)}
                className={cn(
                  'flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap',
                  tab === value
                    ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400'
                    : 'text-ink-600 dark:text-ink-300 hover:bg-ink-100 dark:hover:bg-ink-800',
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
            <button
              onClick={() => { logout(); navigate('/'); }}
              className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-error-500 hover:bg-error-50 dark:hover:bg-error-900/20 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 max-w-2xl">
          {tab === 'profile' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-ink-900 dark:text-white mb-4">Profile Settings</h2>

                {/* Avatar */}
                <div className="flex items-center gap-4 mb-6">
                  <Avatar src={photoURL} alt={name} size="xl" />
                  <div className="flex-1">
                    <Input
                      label="Profile Image URL"
                      value={photoURL}
                      onChange={(e) => setPhotoURL(e.target.value)}
                      placeholder="https://..."
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <Input label="Display Name" value={name} onChange={(e) => setName(e.target.value)} />
                  <Textarea label="Bio" value={bio} onChange={(e) => setBio(e.target.value)} rows={3} placeholder="Tell readers about yourself..." />
                  <div>
                    <label className="block text-sm font-medium text-ink-700 dark:text-ink-300 mb-1.5">Social Links</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Input placeholder="Twitter username" value={socialLinks.twitter || ''} onChange={(e) => setSocialLinks({ ...socialLinks, twitter: e.target.value })} />
                      <Input placeholder="GitHub username" value={socialLinks.github || ''} onChange={(e) => setSocialLinks({ ...socialLinks, github: e.target.value })} />
                      <Input placeholder="LinkedIn username" value={socialLinks.linkedin || ''} onChange={(e) => setSocialLinks({ ...socialLinks, linkedin: e.target.value })} />
                      <Input placeholder="Website URL" value={socialLinks.website || ''} onChange={(e) => setSocialLinks({ ...socialLinks, website: e.target.value })} />
                    </div>
                  </div>
                  <div className="flex justify-end pt-2">
                    <Button onClick={handleSaveProfile}>Save Changes</Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'password' && (
            <div>
              <h2 className="text-xl font-bold text-ink-900 dark:text-white mb-4">Change Password</h2>
              <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
                <Input type="password" label="Current Password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="••••••••" />
                <Input type="password" label="New Password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="••••••••" />
                <Input type="password" label="Confirm New Password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="••••••••" />
                <div className="flex justify-end pt-2">
                  <Button type="submit">Update Password</Button>
                </div>
              </form>
            </div>
          )}

          {tab === 'notifications' && (
            <div>
              <h2 className="text-xl font-bold text-ink-900 dark:text-white mb-4">Notification Preferences</h2>
              <div className="space-y-3">
                {([
                  { key: 'emailNotifications', label: 'Email Notifications', desc: 'Receive email updates about activity on your articles' },
                  { key: 'pushNotifications', label: 'Push Notifications', desc: 'Get in-app notifications for likes, comments, and replies' },
                  { key: 'newsletter', label: 'Newsletter', desc: 'Weekly digest of the best articles on Inkwell' },
                ] as { key: keyof typeof prefs; label: string; desc: string }[]).map(({ key, label, desc }) => (
                  <div key={key} className="card-surface p-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-ink-900 dark:text-white">{label}</p>
                      <p className="text-sm text-ink-400">{desc}</p>
                    </div>
                    <button
                      onClick={() => handlePrefChange(key)}
                      className={cn(
                        'relative h-6 w-11 rounded-full transition-colors',
                        prefs[key] ? 'bg-brand-500' : 'bg-ink-200 dark:bg-ink-700',
                      )}
                    >
                      <span className={cn(
                        'absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform',
                        prefs[key] && 'translate-x-5',
                      )} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'appearance' && (
            <div>
              <h2 className="text-xl font-bold text-ink-900 dark:text-white mb-4">Appearance</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-ink-700 dark:text-ink-300 mb-3">Theme</label>
                  <div className="grid grid-cols-2 gap-3">
                    {(['light', 'dark'] as const).map((t) => (
                      <button
                        key={t}
                        onClick={() => setTheme(t)}
                        className={cn(
                          'p-4 rounded-xl border-2 transition-all text-left',
                          theme === t
                            ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20'
                            : 'border-ink-200 dark:border-ink-800 hover:border-ink-300 dark:hover:border-ink-700',
                        )}
                      >
                        <div className={cn(
                          'h-20 rounded-lg mb-3',
                          t === 'light' ? 'bg-white border border-ink-200' : 'bg-ink-900',
                        )} />
                        <p className="font-medium text-ink-900 dark:text-white capitalize">{t} Mode</p>
                        <p className="text-xs text-ink-400">{t === 'light' ? 'Bright and clean' : 'Easy on the eyes'}</p>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink-700 dark:text-ink-300 mb-3">Language</label>
                  <select
                    className="w-full h-11 px-4 rounded-xl bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800 text-ink-900 dark:text-ink-100 focus:outline-none focus:border-brand-500"
                    defaultValue="en"
                  >
                    <option value="en">English</option>
                    <option value="es">Spanish</option>
                    <option value="fr">French</option>
                    <option value="de">German</option>
                    <option value="ja">Japanese</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
