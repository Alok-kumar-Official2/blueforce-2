import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { testApiConnection, testUploadEndpoint } from '../../services/api/uploadApi';
import { getToken } from '../../utils/secureStore';

const NetworkTest = () => {
  const [testResults, setTestResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const addResult = (test, result) => {
    setTestResults(prev => [...prev, { test, result, timestamp: new Date().toISOString() }]);
  };

  const runBasicConnectivityTest = async () => {
    try {
      setLoading(true);
      console.log('Running basic connectivity test...');
      
      // Test 1: Check if we can reach a simple endpoint
      const response = await fetch('https://httpbin.org/get', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      addResult('Basic Internet Connectivity', {
        success: response.ok,
        status: response.status,
        message: response.ok ? 'Internet connection working' : 'Internet connection failed'
      });
      
    } catch (error) {
      addResult('Basic Internet Connectivity', {
        success: false,
        error: error.message,
        message: 'Failed to connect to internet'
      });
    } finally {
      setLoading(false);
    }
  };

  const runApiConnectivityTest = async () => {
    try {
      setLoading(true);
      console.log('Running API connectivity test...');
      
      const result = await testApiConnection();
      addResult('API Connectivity', result);
      
    } catch (error) {
      addResult('API Connectivity', {
        success: false,
        error: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  const runUploadEndpointTest = async () => {
    try {
      setLoading(true);
      console.log('Running upload endpoint test...');
      
      const result = await testUploadEndpoint();
      addResult('Upload Endpoint', result);
      
    } catch (error) {
      addResult('Upload Endpoint', {
        success: false,
        error: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  const runTokenTest = async () => {
    try {
      setLoading(true);
      console.log('Running token test...');
      
      const token = await getToken();
      addResult('Authentication Token', {
        success: !!token,
        message: token ? 'Token exists' : 'No token found',
        tokenLength: token ? token.length : 0
      });
      
    } catch (error) {
      addResult('Authentication Token', {
        success: false,
        error: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  const runAllTests = async () => {
    setTestResults([]);
    await runTokenTest();
    await runBasicConnectivityTest();
    await runApiConnectivityTest();
    await runUploadEndpointTest();
  };

  const clearResults = () => {
    setTestResults([]);
  };

  return (
    <View className="flex-1 p-4 bg-white">
      <Text className="text-xl font-bold mb-4">Network Diagnostics</Text>
      
      <View className="mb-4">
        <TouchableOpacity
          onPress={runAllTests}
          disabled={loading}
          className={`p-3 rounded-lg mb-2 ${loading ? 'bg-gray-300' : 'bg-blue-500'}`}
        >
          <Text className="text-white text-center font-semibold">
            {loading ? 'Running Tests...' : 'Run All Tests'}
          </Text>
        </TouchableOpacity>
        
        <View className="flex-row space-x-2">
          <TouchableOpacity
            onPress={runTokenTest}
            disabled={loading}
            className="flex-1 p-2 bg-green-500 rounded"
          >
            <Text className="text-white text-center text-sm">Token</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={runBasicConnectivityTest}
            disabled={loading}
            className="flex-1 p-2 bg-yellow-500 rounded"
          >
            <Text className="text-white text-center text-sm">Internet</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={runApiConnectivityTest}
            disabled={loading}
            className="flex-1 p-2 bg-orange-500 rounded"
          >
            <Text className="text-white text-center text-sm">API</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={runUploadEndpointTest}
            disabled={loading}
            className="flex-1 p-2 bg-red-500 rounded"
          >
            <Text className="text-white text-center text-sm">Upload</Text>
          </TouchableOpacity>
        </View>
        
        {testResults.length > 0 && (
          <TouchableOpacity
            onPress={clearResults}
            className="mt-2 p-2 bg-gray-500 rounded"
          >
            <Text className="text-white text-center">Clear Results</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView className="flex-1">
        {testResults.map((item, index) => (
          <View key={index} className="mb-3 p-3 border border-gray-200 rounded">
            <Text className="font-semibold text-lg">{item.test}</Text>
            <Text className="text-sm text-gray-500 mb-2">{item.timestamp}</Text>
            
            <View className={`p-2 rounded ${item.result.success ? 'bg-green-100' : 'bg-red-100'}`}>
              <Text className={`font-semibold ${item.result.success ? 'text-green-800' : 'text-red-800'}`}>
                {item.result.success ? 'SUCCESS' : 'FAILED'}
              </Text>
              
              {item.result.status && (
                <Text className="text-sm">Status: {item.result.status}</Text>
              )}
              
              {item.result.message && (
                <Text className="text-sm">{item.result.message}</Text>
              )}
              
              {item.result.error && (
                <Text className="text-sm text-red-600">Error: {item.result.error}</Text>
              )}
              
              {item.result.tokenLength && (
                <Text className="text-sm">Token Length: {item.result.tokenLength}</Text>
              )}
              
              {item.result.headers && (
                <View className="mt-2">
                  <Text className="text-sm font-semibold">Headers:</Text>
                  <Text className="text-xs">{JSON.stringify(item.result.headers, null, 2)}</Text>
                </View>
              )}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

export default NetworkTest;
