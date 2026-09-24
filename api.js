/**
 * api.js - Centralized API Service for Smart Construction OS
 * Handles all communication with the backend server
 */

var API_BASE_URL = (typeof window !== 'undefined' && (window.VITE_API_URL || window.API_BASE_URL)) || 'http://localhost:5000/api';

// ============ TOKEN MANAGEMENT ============
function apiGetToken() {
  return localStorage.getItem('sc_auth_token') || '';
}

function apiSetToken(token) {
  localStorage.setItem('sc_auth_token', token);
}

function apiRemoveToken() {
  localStorage.removeItem('sc_auth_token');
}

function apiGetCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('sc_current_user')) || null;
  } catch (e) {
    return null;
  }
}

function apiSetCurrentUser(user) {
  localStorage.setItem('sc_current_user', JSON.stringify(user));
}

function apiRemoveCurrentUser() {
  localStorage.removeItem('sc_current_user');
}

// ============ CORE REQUEST HELPER ============
async function apiRequest(endpoint, method, body) {
  var options = {
    method: method || 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  };

  var token = apiGetToken();
  if (token) {
    options.headers['Authorization'] = 'Bearer ' + token;
  }

  if (body && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    options.body = JSON.stringify(body);
  }

  try {
    var response = await fetch(API_BASE_URL + endpoint, options);
    var data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.message || 'Request failed',
        errorKey: data.errorKey || undefined,
        status: response.status,
      };
    }

    return data;
  } catch (error) {
    console.error('API request error:', endpoint, error);
    return {
      success: false,
      message: 'Unable to connect to server. Please ensure backend is running.',
      networkError: true,
    };
  }
}

// ============ AUTH API ============
async function apiRegister(email, password, name, role) {
  var result = await apiRequest('/auth/register', 'POST', {
    email: email,
    password: password,
    name: name,
    role: role,
  });

  if (result.success && result.token) {
    apiSetToken(result.token);
    apiSetCurrentUser(result.user);
  }

  return result;
}

async function apiLogin(email, password) {
  var result = await apiRequest('/auth/login', 'POST', {
    email: email,
    password: password,
  });

  if (result.success && result.token) {
    apiSetToken(result.token);
    apiSetCurrentUser(result.user);
  }

  return result;
}

async function apiGetMe() {
  return await apiRequest('/auth/me', 'GET');
}

function apiLogout() {
  apiRemoveToken();
  apiRemoveCurrentUser();
}

// ============ WORKERS API ============
async function apiGetWorkers(params) {
  var queryStr = '';
  if (params) {
    var parts = [];
    if (params.skill) parts.push('skill=' + encodeURIComponent(params.skill));
    if (params.location) parts.push('location=' + encodeURIComponent(params.location));
    if (params.minRating) parts.push('minRating=' + params.minRating);
    if (params.availability !== undefined) parts.push('availability=' + params.availability);
    if (parts.length > 0) queryStr = '?' + parts.join('&');
  }
  return await apiRequest('/workers' + queryStr, 'GET');
}

async function apiGetWorkerById(id) {
  return await apiRequest('/workers/' + id, 'GET');
}

async function apiUpdateWorkerProfile(data) {
  return await apiRequest('/workers/profile', 'PUT', data);
}

async function apiSaveWorkerPrices(prices) {
  return await apiRequest('/workers/prices', 'PUT', { prices: prices });
}

async function apiGetWorkerPrices() {
  return await apiRequest('/workers/prices/me', 'GET');
}

async function apiSaveDailyRecord(record) {
  return await apiRequest('/workers/daily-record', 'POST', record);
}

async function apiGetDailyRecords() {
  return await apiRequest('/workers/daily-records', 'GET');
}

// ============ HIRING API ============
async function apiCreateHiring(data) {
  return await apiRequest('/hiring', 'POST', data);
}

async function apiGetContractorHiringRequests(status) {
  var query = status ? '?status=' + status : '';
  return await apiRequest('/hiring/contractor/my-requests' + query, 'GET');
}

async function apiGetWorkerHiringRequests(status) {
  var query = status ? '?status=' + status : '';
  return await apiRequest('/hiring/worker/my-requests' + query, 'GET');
}

async function apiAcceptHiring(id) {
  return await apiRequest('/hiring/' + id + '/accept', 'PATCH');
}

async function apiRejectHiring(id) {
  return await apiRequest('/hiring/' + id + '/reject', 'PATCH');
}

async function apiCancelHiring(id) {
  return await apiRequest('/hiring/' + id + '/cancel', 'PATCH');
}

async function apiCompleteHiring(id) {
  return await apiRequest('/hiring/' + id + '/complete', 'PATCH');
}

// ============ INVOICES API ============
async function apiCreateInvoice(data) {
  return await apiRequest('/invoices', 'POST', data);
}

async function apiGetInvoices(search) {
  var query = search ? '?search=' + encodeURIComponent(search) : '';
  return await apiRequest('/invoices' + query, 'GET');
}

async function apiGetInvoiceById(id) {
  return await apiRequest('/invoices/' + id, 'GET');
}

async function apiUpdateInvoice(id, data) {
  return await apiRequest('/invoices/' + id, 'PUT', data);
}

// ============ TRANSACTIONS API ============
async function apiCreateTransaction(data) {
  return await apiRequest('/transactions', 'POST', data);
}

async function apiGetTransactions() {
  return await apiRequest('/transactions', 'GET');
}

async function apiGetTransactionStats() {
  return await apiRequest('/transactions/stats', 'GET');
}

// ============ SOS API ============
async function apiCreateSOS(data) {
  return await apiRequest('/sos', 'POST', data);
}

async function apiGetSOSAlerts() {
  return await apiRequest('/sos', 'GET');
}

async function apiResolveSOS(id) {
  return await apiRequest('/sos/' + id + '/resolve', 'PATCH');
}
