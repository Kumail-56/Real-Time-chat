import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Settings,
  Camera,
  Loader2,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  LogOut,
  Palette,
  ShieldCheck,
  Star,
  Home,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { supabase } from '../lib/supabase';
import { formatDate } from '../lib/utils';
import type { Address } from '../types';

type Tab = 'profile' | 'addresses' | 'settings';

const TABS: { id: Tab; label: string; icon: typeof User }[] = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'addresses', label: 'Addresses', icon: MapPin },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const EMPTY_ADDRESS: Omit<Address, 'id' | 'user_id' | 'created_at'> = {
  full_name: '',
  phone: '',
  address_line1: '',
  address_line2: '',
  city: '',
  state: '',
  postal_code: '',
  country: '',
  is_default: false,
};

export default function Profile() {
  const { user, profile, loading, updateProfile, signOut } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<Tab>('profile');
  const [saving, setSaving] = useState(false);

  // Profile form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Addresses state
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addressesLoading, setAddressesLoading] = useState(true);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS);
  const [savingAddress, setSavingAddress] = useState(false);

  // Sync profile data into form when profile loads/changes
  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name ?? '');
      setPhone(profile.phone ?? '');
      setAvatarUrl(profile.avatar_url ?? '');
    }
  }, [profile]);

  // Load addresses
  useEffect(() => {
    async function loadAddresses() {
      if (!user) {
        setAddressesLoading(false);
        return;
      }
      setAddressesLoading(true);
      const { data } = await supabase
        .from('addresses')
        .select('*')
        .eq('user_id', user.id)
        .order('is_default', { ascending: false })
        .order('created_at', { ascending: false });
      setAddresses((data ?? []) as Address[]);
      setAddressesLoading(false);
    }
    loadAddresses();
  }, [user]);

  // --- Profile handlers ---
  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await updateProfile({
        full_name: fullName,
        phone,
        avatar_url: avatarUrl,
      });
      toast('Profile updated successfully', 'success');
    } catch {
      toast('Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    // Validate file
    if (!file.type.startsWith('image/')) {
      toast('Please select an image file', 'error');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast('Image must be smaller than 2MB', 'error');
      return;
    }

    setUploadingAvatar(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        // Bucket may not exist; fall back to URL input
        toast('Avatar upload unavailable — enter a URL instead', 'warning');
        return;
      }

      const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(filePath);
      const publicUrl = urlData.publicUrl;

      setAvatarUrl(publicUrl);
      await updateProfile({ avatar_url: publicUrl });
      toast('Avatar updated', 'success');
    } catch {
      toast('Failed to upload avatar', 'error');
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // --- Address handlers ---
  const openAddAddress = () => {
    setEditingAddress(null);
    setAddressForm(EMPTY_ADDRESS);
    setShowAddressForm(true);
  };

  const openEditAddress = (addr: Address) => {
    setEditingAddress(addr);
    setAddressForm({
      full_name: addr.full_name,
      phone: addr.phone ?? '',
      address_line1: addr.address_line1,
      address_line2: addr.address_line2 ?? '',
      city: addr.city,
      state: addr.state,
      postal_code: addr.postal_code ?? '',
      country: addr.country,
      is_default: addr.is_default,
    });
    setShowAddressForm(true);
  };

  const closeAddressForm = () => {
    setShowAddressForm(false);
    setEditingAddress(null);
    setAddressForm(EMPTY_ADDRESS);
  };

  const handleSaveAddress = async () => {
    if (!user) return;

    // Basic validation
    if (
      !addressForm.full_name.trim() ||
      !addressForm.address_line1.trim() ||
      !addressForm.city.trim() ||
      !addressForm.country.trim()
    ) {
      toast('Please fill in all required fields', 'warning');
      return;
    }

    setSavingAddress(true);
    try {
      if (addressForm.is_default) {
        // Unset other defaults first
        await supabase
          .from('addresses')
          .update({ is_default: false })
          .eq('user_id', user.id);
      }

      if (editingAddress) {
        // Update
        const { error } = await supabase
          .from('addresses')
          .update({
            full_name: addressForm.full_name,
            phone: addressForm.phone || null,
            address_line1: addressForm.address_line1,
            address_line2: addressForm.address_line2 || null,
            city: addressForm.city,
            state: addressForm.state || null,
            postal_code: addressForm.postal_code || null,
            country: addressForm.country,
            is_default: addressForm.is_default,
          })
          .eq('id', editingAddress.id);
        if (error) throw error;
        toast('Address updated', 'success');
      } else {
        // Insert
        const { error } = await supabase.from('addresses').insert({
          user_id: user.id,
          full_name: addressForm.full_name,
          phone: addressForm.phone || null,
          address_line1: addressForm.address_line1,
          address_line2: addressForm.address_line2 || null,
          city: addressForm.city,
          state: addressForm.state || null,
          postal_code: addressForm.postal_code || null,
          country: addressForm.country,
          is_default: addressForm.is_default,
        });
        if (error) throw error;
        toast('Address added', 'success');
      }

      // Reload addresses
      const { data } = await supabase
        .from('addresses')
        .select('*')
        .eq('user_id', user.id)
        .order('is_default', { ascending: false })
        .order('created_at', { ascending: false });
      setAddresses((data ?? []) as Address[]);
      closeAddressForm();
    } catch {
      toast('Failed to save address', 'error');
    } finally {
      setSavingAddress(false);
    }
  };

  const handleDeleteAddress = async (addr: Address) => {
    if (!user) return;
    try {
      const { error } = await supabase.from('addresses').delete().eq('id', addr.id);
      if (error) throw error;
      setAddresses((prev) => prev.filter((a) => a.id !== addr.id));
      toast('Address deleted', 'info');
    } catch {
      toast('Failed to delete address', 'error');
    }
  };

  const handleSignOut = async () => {
    await signOut();
    toast('Signed out successfully', 'info');
    navigate('/');
  };

  // Loading state
  if (loading) {
    return (
      <div className="container-page py-20">
        <div className="flex h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-8 md:py-12">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-6 md:mb-8"
      >
        <h1 className="font-display text-3xl md:text-4xl font-bold text-neutral-900 dark:text-white">
          My Account
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-neutral-400">
          Manage your profile, addresses, and preferences
        </p>
      </motion.div>

      <div className="grid lg:grid-cols-[220px_1fr] gap-8">
        {/* Sidebar tabs */}
        <motion.aside
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          {/* User summary card */}
          <div className="card p-5 mb-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={fullName || 'Avatar'}
                    className="h-12 w-12 rounded-full object-cover ring-2 ring-primary-500/20"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400">
                    <User className="h-6 w-6" />
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-neutral-900 dark:text-white truncate">
                  {fullName || 'User'}
                </p>
                <p className="text-xs text-gray-500 dark:text-neutral-400 truncate">
                  {profile?.email ?? user?.email}
                </p>
              </div>
            </div>
            {profile?.is_admin && (
              <span className="badge mt-3 bg-accent-100 text-accent-700 dark:bg-accent-900/40 dark:text-accent-300 w-full justify-center">
                <ShieldCheck className="h-3 w-3" /> Admin
              </span>
            )}
          </div>

          {/* Tab nav */}
          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2.5 rounded-lg px-4 py-2.5 text-sm font-medium transition whitespace-nowrap ${
                    isActive
                      ? 'bg-primary-600 text-white shadow-sm shadow-primary-600/20'
                      : 'text-neutral-700 dark:text-neutral-300 hover:bg-gray-100 dark:hover:bg-neutral-800'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </motion.aside>

        {/* Tab content */}
        <div className="min-w-0">
          <AnimatePresence mode="wait">
            {/* ---------- PROFILE TAB ---------- */}
            {activeTab === 'profile' && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="card p-6 md:p-8"
              >
                <h2 className="font-display text-xl font-semibold text-neutral-900 dark:text-white mb-6">
                  Profile Information
                </h2>

                {/* Avatar */}
                <div className="flex items-center gap-5 mb-8">
                  <div className="relative shrink-0">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={fullName || 'Avatar'}
                        className="h-20 w-20 rounded-full object-cover ring-4 ring-primary-500/10"
                      />
                    ) : (
                      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400">
                        <User className="h-10 w-10" />
                      </div>
                    )}
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingAvatar}
                      className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-primary-600 text-white shadow-md hover:bg-primary-700 transition disabled:opacity-50"
                      aria-label="Upload avatar"
                    >
                      {uploadingAvatar ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Camera className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-neutral-900 dark:text-white">
                      Profile Photo
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500 dark:text-neutral-400">
                      Upload from your device (max 2MB) or paste a URL below.
                    </p>
                  </div>
                </div>

                {/* Form fields */}
                <div className="grid sm:grid-cols-2 gap-5">
                  <div className="sm:col-span-2">
                    <label className="label" htmlFor="avatar-url">
                      Avatar URL
                    </label>
                    <input
                      id="avatar-url"
                      type="url"
                      value={avatarUrl}
                      onChange={(e) => setAvatarUrl(e.target.value)}
                      placeholder="https://example.com/avatar.jpg"
                      className="input"
                    />
                  </div>

                  <div>
                    <label className="label" htmlFor="full-name">
                      Full Name
                    </label>
                    <input
                      id="full-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Jane Doe"
                      className="input"
                    />
                  </div>

                  <div>
                    <label className="label" htmlFor="email">
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <input
                        id="email"
                        type="email"
                        value={profile?.email ?? user?.email ?? ''}
                        readOnly
                        disabled
                        className="input pl-9 opacity-60 cursor-not-allowed"
                      />
                    </div>
                    <p className="mt-1 text-xs text-gray-400 dark:text-neutral-500">
                      Email cannot be changed
                    </p>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="label" htmlFor="phone">
                      <Phone className="inline h-3.5 w-3.5 mr-1" />
                      Phone Number
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 123-4567"
                      className="input"
                    />
                  </div>
                </div>

                {/* Save button */}
                <div className="mt-8 flex items-center justify-end gap-3">
                  <button
                    onClick={() => {
                      if (profile) {
                        setFullName(profile.full_name ?? '');
                        setPhone(profile.phone ?? '');
                        setAvatarUrl(profile.avatar_url ?? '');
                      }
                    }}
                    className="btn-outline"
                  >
                    Reset
                  </button>
                  <button
                    onClick={handleSaveProfile}
                    disabled={saving}
                    className="btn-primary"
                  >
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Check className="h-4 w-4" />
                    )}
                    Save Changes
                  </button>
                </div>
              </motion.div>
            )}

            {/* ---------- ADDRESSES TAB ---------- */}
            {activeTab === 'addresses' && (
              <motion.div
                key="addresses"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="space-y-5"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-semibold text-neutral-900 dark:text-white">
                    Saved Addresses
                  </h2>
                  {!showAddressForm && (
                    <button onClick={openAddAddress} className="btn-primary">
                      <Plus className="h-4 w-4" /> Add Address
                    </button>
                  )}
                </div>

                {/* Address form */}
                <AnimatePresence>
                  {showAddressForm && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="card p-6">
                        <div className="mb-4 flex items-center justify-between">
                          <h3 className="font-display text-lg font-semibold text-neutral-900 dark:text-white">
                            {editingAddress ? 'Edit Address' : 'New Address'}
                          </h3>
                          <button
                            onClick={closeAddressForm}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-neutral-800 transition"
                            aria-label="Close form"
                          >
                            <X className="h-5 w-5" />
                          </button>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <label className="label">Full Name *</label>
                            <input
                              type="text"
                              value={addressForm.full_name}
                              onChange={(e) =>
                                setAddressForm((f) => ({ ...f, full_name: e.target.value }))
                              }
                              placeholder="Jane Doe"
                              className="input"
                            />
                          </div>
                          <div>
                            <label className="label">Phone</label>
                            <input
                              type="tel"
                              value={addressForm.phone ?? ''}
                              onChange={(e) =>
                                setAddressForm((f) => ({ ...f, phone: e.target.value }))
                              }
                              placeholder="+1 (555) 123-4567"
                              className="input"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="label">Address Line 1 *</label>
                            <input
                              type="text"
                              value={addressForm.address_line1}
                              onChange={(e) =>
                                setAddressForm((f) => ({ ...f, address_line1: e.target.value }))
                              }
                              placeholder="123 Main Street"
                              className="input"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="label">Address Line 2</label>
                            <input
                              type="text"
                              value={addressForm.address_line2 ?? ''}
                              onChange={(e) =>
                                setAddressForm((f) => ({ ...f, address_line2: e.target.value }))
                              }
                              placeholder="Apartment, suite, etc. (optional)"
                              className="input"
                            />
                          </div>
                          <div>
                            <label className="label">City *</label>
                            <input
                              type="text"
                              value={addressForm.city}
                              onChange={(e) =>
                                setAddressForm((f) => ({ ...f, city: e.target.value }))
                              }
                              placeholder="New York"
                              className="input"
                            />
                          </div>
                          <div>
                            <label className="label">State / Province</label>
                            <input
                              type="text"
                              value={addressForm.state}
                              onChange={(e) =>
                                setAddressForm((f) => ({ ...f, state: e.target.value }))
                              }
                              placeholder="NY"
                              className="input"
                            />
                          </div>
                          <div>
                            <label className="label">Postal Code</label>
                            <input
                              type="text"
                              value={addressForm.postal_code ?? ''}
                              onChange={(e) =>
                                setAddressForm((f) => ({ ...f, postal_code: e.target.value }))
                              }
                              placeholder="10001"
                              className="input"
                            />
                          </div>
                          <div>
                            <label className="label">Country *</label>
                            <input
                              type="text"
                              value={addressForm.country}
                              onChange={(e) =>
                                setAddressForm((f) => ({ ...f, country: e.target.value }))
                              }
                              placeholder="United States"
                              className="input"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-gray-200 dark:border-neutral-700 px-4 py-3 transition hover:bg-gray-50 dark:hover:bg-neutral-800/50">
                              <input
                                type="checkbox"
                                checked={addressForm.is_default}
                                onChange={(e) =>
                                  setAddressForm((f) => ({ ...f, is_default: e.target.checked }))
                                }
                                className="h-4 w-4 rounded border-gray-300 dark:border-neutral-700 text-primary-600 focus:ring-primary-500/50"
                              />
                              <span className="text-sm text-neutral-700 dark:text-neutral-300">
                                Set as default address
                              </span>
                            </label>
                          </div>
                        </div>

                        <div className="mt-6 flex items-center justify-end gap-3">
                          <button onClick={closeAddressForm} className="btn-outline">
                            Cancel
                          </button>
                          <button
                            onClick={handleSaveAddress}
                            disabled={savingAddress}
                            className="btn-primary"
                          >
                            {savingAddress ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Check className="h-4 w-4" />
                            )}
                            {editingAddress ? 'Update Address' : 'Save Address'}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Addresses list */}
                {addressesLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 2 }).map((_, i) => (
                      <div key={i} className="card p-5">
                        <div className="h-5 w-1/3 skeleton rounded mb-3" />
                        <div className="h-4 w-2/3 skeleton rounded mb-2" />
                        <div className="h-4 w-1/2 skeleton rounded" />
                      </div>
                    ))}
                  </div>
                ) : addresses.length === 0 ? (
                  <div className="card p-10 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 dark:bg-neutral-800">
                      <Home className="h-8 w-8 text-gray-400 dark:text-neutral-500" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold text-neutral-900 dark:text-white">
                      No saved addresses
                    </h3>
                    <p className="mt-1 text-sm text-gray-500 dark:text-neutral-400 max-w-sm mx-auto">
                      Add an address to speed up checkout and keep your delivery details handy.
                    </p>
                    {!showAddressForm && (
                      <button onClick={openAddAddress} className="btn-primary mt-5">
                        <Plus className="h-4 w-4" /> Add Your First Address
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {addresses.map((addr) => (
                      <motion.div
                        key={addr.id}
                        layout
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.25 }}
                        className="card p-5 relative"
                      >
                        {addr.is_default && (
                          <span className="badge absolute right-4 top-4 bg-success-100 text-success-700 dark:bg-success-900/40 dark:text-success-300">
                            <Star className="h-3 w-3" /> Default
                          </span>
                        )}
                        <div className="flex items-start gap-3 pr-16">
                          <MapPin className="h-5 w-5 text-primary-500 shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <p className="font-semibold text-neutral-900 dark:text-white">
                              {addr.full_name}
                            </p>
                            {addr.phone && (
                              <p className="text-sm text-gray-500 dark:text-neutral-400 mt-0.5">
                                {addr.phone}
                              </p>
                            )}
                            <p className="mt-2 text-sm text-neutral-700 dark:text-neutral-300">
                              {addr.address_line1}
                              {addr.address_line2 && <><br />{addr.address_line2}</>}
                              <br />
                              {addr.city}
                              {addr.state && `, ${addr.state}`}
                              {addr.postal_code && ` ${addr.postal_code}`}
                              <br />
                              {addr.country}
                            </p>
                          </div>
                        </div>
                        <div className="mt-4 flex items-center gap-2 border-t border-gray-100 dark:border-neutral-800 pt-3">
                          <button
                            onClick={() => openEditAddress(addr)}
                            className="btn-ghost text-xs py-1.5 px-2.5"
                          >
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteAddress(addr)}
                            className="btn-ghost text-xs py-1.5 px-2.5 text-error-600 dark:text-error-400 hover:bg-error-50 dark:hover:bg-error-950/30"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* ---------- SETTINGS TAB ---------- */}
            {activeTab === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="space-y-5"
              >
                {/* Theme preference */}
                <div className="card p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 dark:bg-primary-900/30 shrink-0">
                      <Palette className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-semibold text-neutral-900 dark:text-white">
                        Theme Preference
                      </h3>
                      <p className="mt-1 text-sm text-gray-500 dark:text-neutral-400">
                        This app defaults to dark mode for a comfortable viewing experience.
                        You can toggle between light and dark themes using the switch in the navbar.
                        Your preference is saved automatically.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Account info */}
                <div className="card p-6">
                  <h3 className="font-display text-lg font-semibold text-neutral-900 dark:text-white mb-4">
                    Account Information
                  </h3>
                  <dl className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <dt className="flex items-center gap-2 text-gray-500 dark:text-neutral-400">
                        <Mail className="h-4 w-4" /> Email
                      </dt>
                      <dd className="font-medium text-neutral-900 dark:text-white">
                        {profile?.email ?? user?.email}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <dt className="flex items-center gap-2 text-gray-500 dark:text-neutral-400">
                        <User className="h-4 w-4" /> Account ID
                      </dt>
                      <dd className="font-mono text-xs text-neutral-700 dark:text-neutral-300">
                        {user?.id.slice(0, 8)}…{user?.id.slice(-4)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <dt className="flex items-center gap-2 text-gray-500 dark:text-neutral-400">
                        <ShieldCheck className="h-4 w-4" /> Role
                      </dt>
                      <dd className="font-medium text-neutral-900 dark:text-white">
                        {profile?.is_admin ? 'Administrator' : 'Customer'}
                      </dd>
                    </div>
                    {user?.created_at && (
                      <div className="flex items-center justify-between text-sm">
                        <dt className="flex items-center gap-2 text-gray-500 dark:text-neutral-400">
                          <Star className="h-4 w-4" /> Member Since
                        </dt>
                        <dd className="font-medium text-neutral-900 dark:text-white">
                          {formatDate(user.created_at)}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>

                {/* Danger zone */}
                <div className="card p-6 border-error-200 dark:border-error-900/50">
                  <h3 className="font-display text-lg font-semibold text-neutral-900 dark:text-white mb-1">
                    Sign Out
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-neutral-400 mb-4">
                    Sign out of your account on this device. You'll need to sign in again to access your orders and saved items.
                  </p>
                  <button
                    onClick={handleSignOut}
                    className="btn-outline text-error-600 dark:text-error-400 border-error-200 dark:border-error-900/50 hover:bg-error-50 dark:hover:bg-error-950/30"
                  >
                    <LogOut className="h-4 w-4" /> Sign Out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
