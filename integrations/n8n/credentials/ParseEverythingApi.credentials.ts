import {
  IAuthenticateGeneric,
  ICredentialTestRequest,
  ICredentialType,
  INodeProperties,
} from 'n8n-workflow';

export class ParseEverythingApi implements ICredentialType {
  name = 'parseEverythingApi';
  displayName = 'Parse Everything API';
  documentationUrl = 'https://parse-everything.com/docs.php';

  properties: INodeProperties[] = [
    {
      displayName: 'API Key',
      name: 'apiKey',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      required: true,
      placeholder: 'pe_live_...',
      description: 'Unified API key from https://parse-everything.com/dashboard/index.php',
    },
  ];

  authenticate: IAuthenticateGeneric = {
    type: 'generic',
    properties: {
      headers: {
        Authorization: '=Bearer {{$credentials.apiKey}}',
      },
    },
  };

  test: ICredentialTestRequest = {
    request: {
      baseURL: 'https://parse-everything.com',
      url: '/api/v1/logs.php?limit=1',
      method: 'GET',
    },
  };
}
