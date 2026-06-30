import { authHeader } from './authHeader';
import { handleResponse } from './handleResponse';

type AllType = string | number | Blob | File;

async function getRequest(requestURL: string, auth = true) {
  const requestFn = async () => {
    const requestOptions: RequestInit = {
      method: 'GET',
    };
    if (auth) {
      const authHeaders = await authHeader();
      requestOptions.headers = authHeaders;
    }
    const response = await fetch(requestURL, requestOptions);
    return handleResponse(response, requestFn);
  };
  return requestFn();
}

async function postRequest(
  requestURL: string,
  payload: any,
  auth = true,
  stringify = true
) {
  const requestOptions: RequestInit = {
    method: 'POST',
    body: stringify
      ? (JSON.stringify(payload) as BodyInit)
      : (payload as BodyInit),
  };
  if (auth) {
    const authHeaders = await authHeader(stringify);
    // console.log("Auth Headers:", authHeaders);
    requestOptions.headers = authHeaders;
  }
  return fetch(requestURL, requestOptions).then(handleResponse);
}

async function deleteRequest(
  requestURL: string,
  payload?: AllType,
  auth = true,
  stringify = true
) {
  const requestOptions: RequestInit = {
    method: 'DELETE',
  };
  if (payload) {
    requestOptions.body = stringify
      ? (JSON.stringify(payload) as BodyInit)
      : (payload as BodyInit);
  }
  if (auth) {
    const authHeaders = await authHeader();
    requestOptions.headers = authHeaders;
  }
  return fetch(requestURL, requestOptions).then(handleResponse);
}

async function putRequest(
  requestURL: string,
  payload: AllType,
  auth = true,
  stringify = true
) {
  const requestOptions: RequestInit = {
    method: 'PUT',
    body: stringify
      ? (JSON.stringify(payload) as BodyInit)
      : (payload as BodyInit),
  };
  if (auth) {
    const authHeaders = await authHeader(stringify);
    requestOptions.headers = authHeaders;
  }
  return fetch(requestURL, requestOptions).then(handleResponse);
}

async function patchRequest(
  requestURL: string,
  payload: AllType | null,
  auth = true,
  stringify = true
) {
  const requestOptions: RequestInit = {
    method: 'PATCH',
  };
  if (payload !== null) {
    requestOptions.body = stringify
      ? (JSON.stringify(payload) as BodyInit)
      : (payload as BodyInit);
  }
  if (auth) {
    const authHeaders = await authHeader(stringify);
    requestOptions.headers = authHeaders;
  }
  return fetch(requestURL, requestOptions).then(handleResponse);
}

const apiHandler = {
  getRequest,
  postRequest,
  deleteRequest,
  putRequest,
  patchRequest,
};

export { apiHandler };