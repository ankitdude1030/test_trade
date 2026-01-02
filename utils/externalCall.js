const https = require('https');
const http = require('http');
const { URL } = require('url');


/**
 * Makes an external HTTP/HTTPS call to another server
 * @param {string} url - Complete URL to make the request to
 * @param {string} method - HTTP method (GET, POST, PUT, DELETE, etc.)
 * @param {Object|null} data - Request body data (for POST, PUT, etc.)
 * @param {Object} headers - Additional headers (optional)
 * @param {number} timeout - Request timeout in milliseconds (default: 10000)
 * @returns {Promise<Object>} - Promise that resolves with response data
 */
async function makeExternalCall(url, method = 'GET', data = null, headers = {}, timeout = 10000) {
  return new Promise((resolve, reject) => {
    try {
      const parsedUrl = new URL(url);
      const isHttps = parsedUrl.protocol === 'https:';
      const client = isHttps ? https : http;
      
      // Prepare request body
      let requestBody = '';
      if (data && (method !== 'GET' && method !== 'HEAD')) {
        requestBody = typeof data === 'string' ? data : JSON.stringify(data);
      }
      
      // Default headers
      const defaultHeaders = {
        'Content-Type': 'application/json',
        // 'User-Agent': 'Node.js External Call Utility',
        ...headers
      };
      
      // Add content length if there's a body
      if (requestBody) {
        defaultHeaders['Content-Length'] = Buffer.byteLength(requestBody);
      }
      
      const options = {
        hostname: parsedUrl.hostname,
        port: parsedUrl.port || (isHttps ? 443 : 80),
        path: parsedUrl.pathname + parsedUrl.search,
        method: method.toUpperCase(),
        headers: defaultHeaders,
        timeout: timeout
      };
      
      const req = client.request(options, (res) => {
        let responseData = '';
        
        res.on('data', (chunk) => {
          responseData += chunk;
        });
        
        res.on('end', () => {
          try {
            // Try to parse JSON response
            let parsedData;
            try {
              parsedData = JSON.parse(responseData);
            } catch (parseError) {
              // If not JSON, return as string
              parsedData = responseData;
            }
            
            const response = {
              success: res.statusCode >= 200 && res.statusCode < 300,
              statusCode: res.statusCode,
              statusMessage: res.statusMessage,
              headers: res.headers,
              data: parsedData,
              rawData: responseData
            };
            
            resolve(response);
          } catch (error) {
            reject({
              success: false,
              error: 'Failed to process response',
              details: error.message
            });
          }
        });
      });
      
      req.on('error', (error) => {
        reject({
          success: false,
          error: 'Request failed',
          details: error.message
        });
      });
      
      req.on('timeout', () => {
        req.destroy();
        reject({
          success: false,
          error: 'Request timeout',
          details: `Request timed out after ${timeout}ms`
        });
      });
      
      // Write request body if present
      if (requestBody) {
        req.write(requestBody);
      }
      
      req.end();
      
    } catch (error) {
      reject({
        success: false,
        error: 'Invalid request configuration',
        details: error.message
      });
    }
  });
}



// Convenience methods for common HTTP operations
const externalCall = {
  /**
   * Make a GET request
   * @param {string} url - URL to request
   * @param {Object} headers - Optional headers
   * @returns {Promise<Object>} Response object
   */
  get: (url, headers = {}) => makeExternalCall(url, 'GET', null, headers),
  
  /**
   * Make a POST request
   * @param {string} url - URL to request
   * @param {Object} data - Data to send
   * @param {Object} headers - Optional headers
   * @returns {Promise<Object>} Response object
   */
  post: (url, data, headers = {}) => makeExternalCall(url, 'POST', data, headers),
  
  /**
   * Make a PUT request
   * @param {string} url - URL to request
   * @param {Object} data - Data to send
   * @param {Object} headers - Optional headers
   * @returns {Promise<Object>} Response object
   */
  put: (url, data, headers = {}) => makeExternalCall(url, 'PUT', data, headers),
  
  /**
   * Make a DELETE request
   * @param {string} url - URL to request
   * @param {Object} headers - Optional headers
   * @returns {Promise<Object>} Response object
   */
  delete: (url, headers = {}) => makeExternalCall(url, 'DELETE', null, headers),
  
  /**
   * Make a PATCH request
   * @param {string} url - URL to request
   * @param {Object} data - Data to send
   * @param {Object} headers - Optional headers
   * @returns {Promise<Object>} Response object
   */
  patch: (url, data, headers = {}) => makeExternalCall(url, 'PATCH', data, headers)
};

module.exports = {
  makeExternalCall,
  externalCall
};

/*
USAGE EXAMPLES:

// Using the main function
const { makeExternalCall } = require('./utils/externalCall');

// GET request
const response = await makeExternalCall('https://api.example.com/users', 'GET');

// POST request with data
const postResponse = await makeExternalCall(
  'https://api.example.com/users', 
  'POST', 
  { name: 'John', email: 'john@example.com' }
);

// Using convenience methods
const { externalCall } = require('./utils/externalCall');

// GET request
const users = await externalCall.get('https://api.example.com/users');

// POST request
const newUser = await externalCall.post('https://api.example.com/users', {
  name: 'Jane',
  email: 'jane@example.com'
});

// Response format:
{
  success: true/false,
  statusCode: 200,
  statusMessage: 'OK',
  headers: {...},
  data: {...}, // Parsed JSON or raw string
  rawData: '...' // Raw response string
}
*/