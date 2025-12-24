'use client';

import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';
import { 
  Users, 
  Mail, 
  Phone, 
  Briefcase, 
  Building2, 
  Search,
  Filter,
  UserCheck,
  UserX,
  MoreVertical
} from 'lucide-react';

interface User {
  id: number;
  email: string;
  name: string;
  position?: string;
  department?: string;
  phone_number?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export default function MembersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [users, searchQuery, filterStatus]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/users/?limit=100');
      setUsers(response.data.data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    let filtered = users;

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(user => 
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.department?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.position?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by status
    if (filterStatus === 'active') {
      filtered = filtered.filter(user => user.is_active);
    } else if (filterStatus === 'inactive') {
      filtered = filtered.filter(user => !user.is_active);
    }

    setFilteredUsers(filtered);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Members</h1>
          <p className="text-gray-600 mt-1">
            {filteredUsers.length} of {users.length} members
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg ${
              viewMode === 'grid'
                ? 'bg-blue-100 text-blue-600'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <div className="grid grid-cols-2 gap-1">
              <div className="w-2 h-2 bg-current rounded-sm"></div>
              <div className="w-2 h-2 bg-current rounded-sm"></div>
              <div className="w-2 h-2 bg-current rounded-sm"></div>
              <div className="w-2 h-2 bg-current rounded-sm"></div>
            </div>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg ${
              viewMode === 'list'
                ? 'bg-blue-100 text-blue-600'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <div className="space-y-1">
              <div className="w-5 h-0.5 bg-current rounded"></div>
              <div className="w-5 h-0.5 bg-current rounded"></div>
              <div className="w-5 h-0.5 bg-current rounded"></div>
            </div>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search members by name, email, department..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <Filter size={20} className="text-gray-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      {/* Members Grid/List */}
      {filteredUsers.length === 0 ? (
        <div className="card text-center py-12">
          <Users className="mx-auto text-gray-400 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No members found</h3>
          <p className="text-gray-600">Try adjusting your search or filter criteria</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredUsers.map((user) => (
            <div key={user.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 to-sky-600 flex items-center justify-center text-white font-semibold">
                    {getInitials(user.name)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{user.name}</h3>
                    {user.is_active ? (
                      <span className="inline-flex items-center gap-1 text-xs text-green-600">
                        <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                        <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                        Inactive
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Mail size={16} className="flex-shrink-0" />
                  <span className="truncate">{user.email}</span>
                </div>
                {user.position && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Briefcase size={16} className="flex-shrink-0" />
                    <span className="truncate">{user.position}</span>
                  </div>
                )}
                {user.department && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Building2 size={16} className="flex-shrink-0" />
                    <span className="truncate">{user.department}</span>
                  </div>
                )}
                {user.phone_number && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Phone size={16} className="flex-shrink-0" />
                    <span className="truncate">{user.phone_number}</span>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200 text-xs text-gray-500">
                Joined {formatDate(user.created_at)}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card divide-y divide-gray-200">
          {filteredUsers.map((user) => (
            <div key={user.id} className="py-4 first:pt-0 last:pb-0">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 to-sky-600 flex items-center justify-center text-white font-semibold flex-shrink-0">
                  {getInitials(user.name)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900">{user.name}</h3>
                    {user.is_active ? (
                      <span className="inline-flex items-center gap-1 text-xs text-green-600">
                        <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                        <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                        Inactive
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                    <span className="flex items-center gap-1">
                      <Mail size={14} />
                      {user.email}
                    </span>
                    {user.position && (
                      <span className="flex items-center gap-1">
                        <Briefcase size={14} />
                        {user.position}
                      </span>
                    )}
                    {user.department && (
                      <span className="flex items-center gap-1">
                        <Building2 size={14} />
                        {user.department}
                      </span>
                    )}
                    {user.phone_number && (
                      <span className="flex items-center gap-1">
                        <Phone size={14} />
                        {user.phone_number}
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-xs text-gray-500 text-right flex-shrink-0">
                  <div>Joined</div>
                  <div>{formatDate(user.created_at)}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Members</p>
              <h3 className="text-2xl font-bold text-gray-900">{users.length}</h3>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <Users className="text-blue-600" size={24} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Active</p>
              <h3 className="text-2xl font-bold text-gray-900">
                {users.filter(u => u.is_active).length}
              </h3>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <UserCheck className="text-green-600" size={24} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Inactive</p>
              <h3 className="text-2xl font-bold text-gray-900">
                {users.filter(u => !u.is_active).length}
              </h3>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <UserX className="text-gray-600" size={24} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
