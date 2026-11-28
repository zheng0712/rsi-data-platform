const familyId = 'cn.edu.whu';
const memStoreId = `@${familyId}/FLOW_MEM_STORE`;
const memRecallId = `@${familyId}/FLOW_MEM_RECALL`;
const memUpdateId = `@${familyId}/FLOW_MEM_UPDATE`;

const memStoreTriggerId = `@${familyId}/MEM_TRIGGER`;
const memStoreEmbedNewId = `@${familyId}/MEM_EMBED_NEW`;
const memStoreSearchId = `@${familyId}/MEM_SEARCH_STORE`;
const memStoreScoreId = `@${familyId}/MEM_SCORE_STORE`;
const memStoreMatchId = `@${familyId}/MEM_MATCH`;
const memStoreUpdateId = `@${familyId}/MEM_UPDATE_STORE`;
const memStoreBuildId = `@${familyId}/MEM_BUILD`;

const memRecallEmbedQueryId = `@${familyId}/MEM_EMBED_QUERY_RECALL`;
const memRecallSearchId = `@${familyId}/MEM_SEARCH_RECALL`;
const memRecallScoreId = `@${familyId}/MEM_SCORE_RECALL`;
const memRecallSelectId = `@${familyId}/MEM_SELECT`;

const memUpdateEmbedQueryId = `@${familyId}/MEM_EMBED_QUERY_UPDATE`;
const memUpdateSearchId = `@${familyId}/MEM_SEARCH_UPDATE`;
const memUpdateScoreId = `@${familyId}/MEM_SCORE_UPDATE`;
const memUpdateSelectId = `@${familyId}/MEM_SELECT_UPDATE`;
const memUpdateEmbedNewId = `@${familyId}/MEM_EMBED_NEW_UPDATE`;
const memUpdateExpireId = `@${familyId}/MEM_EXPIRE`;
const memUpdateUpdateId = `@${familyId}/MEM_UPDATE_UPDATE`;
const memUpdateEndId = `@${familyId}/MEM_END`;

const memStoreFields = [
  { notes: '流程 ID', name: 'id', length: '64', type: 'String', fieldTitle: '流程 ID' },
  { notes: '用户文本', editable: true, notnull: true, name: 'userText', length: '2048', type: 'String', fieldTitle: '用户文本' },
  { notes: '项目 ID', name: 'itemId', length: '64', type: 'String', fieldTitle: '项目 ID' },
  { notes: '动作', name: 'action', length: '32', type: 'String', fieldTitle: '动作' },
];

const memRecallFields = [
  { notes: '流程 ID', name: 'id', length: '64', type: 'String', fieldTitle: '流程 ID' },
  { notes: '查询文本', editable: true, notnull: true, name: 'queryText', length: '2048', type: 'String', fieldTitle: '查询文本' },
  { notes: '是否命中', name: 'hit', length: '1', type: 'Boolean', fieldTitle: '是否命中' },
  { notes: '注入文本', name: 'injectedText', length: '4096', type: 'String', fieldTitle: '注入文本' },
];

const memUpdateFields = [
  { notes: '流程 ID', name: 'id', length: '64', type: 'String', fieldTitle: '流程 ID' },
  { notes: '查询文本', editable: true, notnull: true, name: 'queryText', length: '2048', type: 'String', fieldTitle: '查询文本' },
  { notes: '是否命中', name: 'hit', length: '1', type: 'Boolean', fieldTitle: '是否命中' },
  { notes: '废弃 ID', name: 'deprecatedId', length: '64', type: 'String', fieldTitle: '废弃 ID' },
];

export const mem_flow_orchestration_test = {
  id: 'mem-orchestration',
  elements: [
    // 记忆存储流程
    {
      id: memStoreId,
      name: '记忆存储流程',
      type: 'flow',
      color: '#5cdbd3',
      x: 130,
      y: 50,
      select: false,
      locked: false,
      pendant: {
        data: {
          type: 'flow',
          detail: {
            id: memStoreId,
            flow: {
              module: 'flow', flowTitle: '记忆存储', name: 'FLOW_MEM_STORE',
              id: memStoreId, params: ['userText', 'phase', 'taskFinished', 'rawContent', 'memoryType', 'memKey', 'taskScope', 'keywordsJson', 'sessionId', 'storePath', 'embedModel', 'vectorThreshold', 'finalThreshold'],
              results: ['itemId', 'action', 'matched', 'reason'],
            },
            component: { id: memStoreId, flowId: memStoreId, isCollapse: false, x: 130, y: 50 },
            fields: memStoreFields.map((field) => ({ field })),
            familyId,
            thirdParty: false,
            size: { width: 140, height: 85 },
          },
        },
      },
    },
    {
      id: memStoreTriggerId,
      name: '记忆触发',
      type: 'node',
      color: '#95de64',
      x: 140,
      y: 180,
      select: false,
      locked: false,
      pendant: {
        data: {
          type: 'node',
          detail: {
            id: memStoreTriggerId,
            node: { nodeType: 'flow', title: '记忆触发', reference: '@cn.edu.whu/FLOW_MEM_TRIGGER', id: memStoreTriggerId },
            component: { id: memStoreTriggerId, nodeId: memStoreTriggerId, isCollapse: false, x: 140, y: 180 },
            fields: [],
            familyId,
            thirdParty: false,
            size: { width: 120, height: 70 },
          },
        },
      },
    },
    {
      id: memStoreEmbedNewId,
      name: '新内容嵌入',
      type: 'node',
      color: '#69c0ff',
      x: 140,
      y: 300,
      select: false,
      locked: false,
      pendant: {
        data: {
          type: 'node',
          detail: {
            id: memStoreEmbedNewId,
            node: { nodeType: 'flow', title: '新内容嵌入', reference: '@cn.edu.whu/FLOW_MEM_EMBED', id: memStoreEmbedNewId },
            component: { id: memStoreEmbedNewId, nodeId: memStoreEmbedNewId, isCollapse: false, x: 140, y: 300 },
            fields: [],
            familyId,
            thirdParty: false,
            size: { width: 120, height: 70 },
          },
        },
      },
    },
    {
      id: memStoreSearchId,
      name: '记忆搜索',
      type: 'node',
      color: '#ffc069',
      x: 140,
      y: 420,
      select: false,
      locked: false,
      pendant: {
        data: {
          type: 'node',
          detail: {
            id: memStoreSearchId,
            node: { nodeType: 'flow', title: '记忆搜索', reference: '@cn.edu.whu/FLOW_MEM_SEARCH', id: memStoreSearchId },
            component: { id: memStoreSearchId, nodeId: memStoreSearchId, isCollapse: false, x: 140, y: 420 },
            fields: [],
            familyId,
            thirdParty: false,
            size: { width: 120, height: 70 },
          },
        },
      },
    },
    {
      id: memStoreScoreId,
      name: '记忆评分',
      type: 'node',
      color: '#ff85c0',
      x: 140,
      y: 540,
      select: false,
      locked: false,
      pendant: {
        data: {
          type: 'node',
          detail: {
            id: memStoreScoreId,
            node: { nodeType: 'flow', title: '记忆评分', reference: '@cn.edu.whu/FLOW_MEM_SCORE', id: memStoreScoreId },
            component: { id: memStoreScoreId, nodeId: memStoreScoreId, isCollapse: false, x: 140, y: 540 },
            fields: [],
            familyId,
            thirdParty: false,
            size: { width: 120, height: 70 },
          },
        },
      },
    },
    {
      id: memStoreMatchId,
      name: '记忆匹配',
      type: 'node',
      color: '#b37feb',
      x: 140,
      y: 660,
      select: false,
      locked: false,
      pendant: {
        data: {
          type: 'node',
          detail: {
            id: memStoreMatchId,
            node: { nodeType: 'flow', title: '记忆匹配', reference: '@cn.edu.whu/FLOW_MEM_MATCH', id: memStoreMatchId },
            component: { id: memStoreMatchId, nodeId: memStoreMatchId, isCollapse: false, x: 140, y: 660 },
            fields: [],
            familyId,
            thirdParty: false,
            size: { width: 120, height: 70 },
          },
        },
      },
    },
    {
      id: memStoreUpdateId,
      name: '记忆更新',
      type: 'node',
      color: '#ff7875',
      x: 280,
      y: 820,
      select: false,
      locked: false,
      pendant: {
        data: {
          type: 'node',
          detail: {
            id: memStoreUpdateId,
            node: { nodeType: 'flow', title: '记忆更新', reference: '@cn.edu.whu/FLOW_MEM_UPDATE_ROW', id: memStoreUpdateId },
            component: { id: memStoreUpdateId, nodeId: memStoreUpdateId, isCollapse: false, x: 280, y: 820 },
            fields: [],
            familyId,
            thirdParty: false,
            size: { width: 120, height: 70 },
          },
        },
      },
    },
    {
      id: memStoreBuildId,
      name: '记忆构建',
      type: 'node',
      color: '#ff7875',
      x: 40,
      y: 820,
      select: false,
      locked: false,
      pendant: {
        data: {
          type: 'node',
          detail: {
            id: memStoreBuildId,
            node: { nodeType: 'flow', title: '记忆构建', reference: '@cn.edu.whu/FLOW_MEM_BUILD', id: memStoreBuildId },
            component: { id: memStoreBuildId, nodeId: memStoreBuildId, isCollapse: false, x: 40, y: 820 },
            fields: [],
            familyId,
            thirdParty: false,
            size: { width: 120, height: 70 },
          },
        },
      },
    },
    // 记忆召回流程
    {
      id: memRecallId,
      name: '记忆召回流程',
      type: 'flow',
      color: '#5cdbd3',
      x: 530,
      y: 50,
      select: false,
      locked: false,
      pendant: {
        data: {
          type: 'flow',
          detail: {
            id: memRecallId,
            flow: {
              module: 'flow', flowTitle: '记忆召回', name: 'FLOW_MEM_RECALL',
              id: memRecallId, params: ['queryText', 'queryKeywordsJson', 'queryTaskType', 'storePath', 'embedModel', 'vectorThreshold', 'finalThreshold', 'perTypeTopK'],
              results: ['selectedJson', 'selectedIds', 'selectedItemId', 'injectedText', 'hit', 'detail'],
            },
            component: { id: memRecallId, flowId: memRecallId, isCollapse: false, x: 530, y: 50 },
            fields: memRecallFields.map((field) => ({ field })),
            familyId,
            thirdParty: false,
            size: { width: 140, height: 85 },
          },
        },
      },
    },
    {
      id: memRecallEmbedQueryId,
      name: '查询嵌入',
      type: 'node',
      color: '#95de64',
      x: 540,
      y: 180,
      select: false,
      locked: false,
      pendant: {
        data: {
          type: 'node',
          detail: {
            id: memRecallEmbedQueryId,
            node: { nodeType: 'flow', title: '查询嵌入', reference: '@cn.edu.whu/FLOW_MEM_EMBED', id: memRecallEmbedQueryId },
            component: { id: memRecallEmbedQueryId, nodeId: memRecallEmbedQueryId, isCollapse: false, x: 540, y: 180 },
            fields: [],
            familyId,
            thirdParty: false,
            size: { width: 120, height: 70 },
          },
        },
      },
    },
    {
      id: memRecallSearchId,
      name: '记忆搜索',
      type: 'node',
      color: '#69c0ff',
      x: 540,
      y: 300,
      select: false,
      locked: false,
      pendant: {
        data: {
          type: 'node',
          detail: {
            id: memRecallSearchId,
            node: { nodeType: 'flow', title: '记忆搜索', reference: '@cn.edu.whu/FLOW_MEM_SEARCH', id: memRecallSearchId },
            component: { id: memRecallSearchId, nodeId: memRecallSearchId, isCollapse: false, x: 540, y: 300 },
            fields: [],
            familyId,
            thirdParty: false,
            size: { width: 120, height: 70 },
          },
        },
      },
    },
    {
      id: memRecallScoreId,
      name: '记忆评分',
      type: 'node',
      color: '#ffc069',
      x: 540,
      y: 420,
      select: false,
      locked: false,
      pendant: {
        data: {
          type: 'node',
          detail: {
            id: memRecallScoreId,
            node: { nodeType: 'flow', title: '记忆评分', reference: '@cn.edu.whu/FLOW_MEM_SCORE', id: memRecallScoreId },
            component: { id: memRecallScoreId, nodeId: memRecallScoreId, isCollapse: false, x: 540, y: 420 },
            fields: [],
            familyId,
            thirdParty: false,
            size: { width: 120, height: 70 },
          },
        },
      },
    },
    {
      id: memRecallSelectId,
      name: '记忆选择',
      type: 'node',
      color: '#ff85c0',
      x: 540,
      y: 540,
      select: false,
      locked: false,
      pendant: {
        data: {
          type: 'node',
          detail: {
            id: memRecallSelectId,
            node: { nodeType: 'flow', title: '记忆选择', reference: '@cn.edu.whu/FLOW_MEM_SELECT', id: memRecallSelectId },
            component: { id: memRecallSelectId, nodeId: memRecallSelectId, isCollapse: false, x: 540, y: 540 },
            fields: [],
            familyId,
            thirdParty: false,
            size: { width: 120, height: 70 },
          },
        },
      },
    },
    // 记忆更新流程
    {
      id: memUpdateId,
      name: '记忆更新流程',
      type: 'flow',
      color: '#5cdbd3',
      x: 810,
      y: 50,
      select: false,
      locked: false,
      pendant: {
        data: {
          type: 'flow',
          detail: {
            id: memUpdateId,
            flow: {
              module: 'flow', flowTitle: '记忆更新', name: 'FLOW_MEM_UPDATE',
              id: memUpdateId, params: ['queryText', 'queryKeywordsJson', 'queryTaskType', 'newRawContent', 'memoryType', 'memKey', 'taskScope', 'newKeywordsJson', 'sessionId', 'trigger', 'storePath', 'embedModel', 'vectorThreshold', 'finalThreshold', 'now'],
              results: ['itemId', 'action', 'deprecatedId', 'hit'],
            },
            component: { id: memUpdateId, flowId: memUpdateId, isCollapse: false, x: 810, y: 50 },
            fields: memUpdateFields.map((field) => ({ field })),
            familyId,
            thirdParty: false,
            size: { width: 140, height: 85 },
          },
        },
      },
    },
    {
      id: memUpdateEmbedQueryId,
      name: '查询嵌入',
      type: 'node',
      color: '#95de64',
      x: 820,
      y: 180,
      select: false,
      locked: false,
      pendant: {
        data: {
          type: 'node',
          detail: {
            id: memUpdateEmbedQueryId,
            node: { nodeType: 'flow', title: '查询嵌入', reference: '@cn.edu.whu/FLOW_MEM_EMBED', id: memUpdateEmbedQueryId },
            component: { id: memUpdateEmbedQueryId, nodeId: memUpdateEmbedQueryId, isCollapse: false, x: 820, y: 180 },
            fields: [],
            familyId,
            thirdParty: false,
            size: { width: 120, height: 70 },
          },
        },
      },
    },
    {
      id: memUpdateSearchId,
      name: '记忆搜索',
      type: 'node',
      color: '#69c0ff',
      x: 820,
      y: 300,
      select: false,
      locked: false,
      pendant: {
        data: {
          type: 'node',
          detail: {
            id: memUpdateSearchId,
            node: { nodeType: 'flow', title: '记忆搜索', reference: '@cn.edu.whu/FLOW_MEM_SEARCH', id: memUpdateSearchId },
            component: { id: memUpdateSearchId, nodeId: memUpdateSearchId, isCollapse: false, x: 820, y: 300 },
            fields: [],
            familyId,
            thirdParty: false,
            size: { width: 120, height: 70 },
          },
        },
      },
    },
    {
      id: memUpdateScoreId,
      name: '记忆评分',
      type: 'node',
      color: '#ffc069',
      x: 820,
      y: 420,
      select: false,
      locked: false,
      pendant: {
        data: {
          type: 'node',
          detail: {
            id: memUpdateScoreId,
            node: { nodeType: 'flow', title: '记忆评分', reference: '@cn.edu.whu/FLOW_MEM_SCORE', id: memUpdateScoreId },
            component: { id: memUpdateScoreId, nodeId: memUpdateScoreId, isCollapse: false, x: 820, y: 420 },
            fields: [],
            familyId,
            thirdParty: false,
            size: { width: 120, height: 70 },
          },
        },
      },
    },
    {
      id: memUpdateSelectId,
      name: '记忆选择',
      type: 'node',
      color: '#ff85c0',
      x: 820,
      y: 540,
      select: false,
      locked: false,
      pendant: {
        data: {
          type: 'node',
          detail: {
            id: memUpdateSelectId,
            node: { nodeType: 'flow', title: '记忆选择', reference: '@cn.edu.whu/FLOW_MEM_SELECT', id: memUpdateSelectId },
            component: { id: memUpdateSelectId, nodeId: memUpdateSelectId, isCollapse: false, x: 820, y: 540 },
            fields: [],
            familyId,
            thirdParty: false,
            size: { width: 120, height: 70 },
          },
        },
      },
    },
    {
      id: memUpdateEndId,
      name: '结束（不更新）',
      type: 'node',
      color: '#bfbfbf',
      x: 740,
      y: 660,
      select: false,
      locked: false,
      pendant: {
        data: {
          type: 'node',
          detail: {
            id: memUpdateEndId,
            node: { nodeType: 'flow', title: '结束', reference: '', id: memUpdateEndId },
            component: { id: memUpdateEndId, nodeId: memUpdateEndId, isCollapse: false, x: 740, y: 660 },
            fields: [],
            familyId,
            thirdParty: false,
            size: { width: 120, height: 70 },
          },
        },
      },
    },
    {
      id: memUpdateEmbedNewId,
      name: '新内容嵌入',
      type: 'node',
      color: '#b37feb',
      x: 1000,
      y: 660,
      select: false,
      locked: false,
      pendant: {
        data: {
          type: 'node',
          detail: {
            id: memUpdateEmbedNewId,
            node: { nodeType: 'flow', title: '新内容嵌入', reference: '@cn.edu.whu/FLOW_MEM_EMBED', id: memUpdateEmbedNewId },
            component: { id: memUpdateEmbedNewId, nodeId: memUpdateEmbedNewId, isCollapse: false, x: 1000, y: 660 },
            fields: [],
            familyId,
            thirdParty: false,
            size: { width: 120, height: 70 },
          },
        },
      },
    },
    {
      id: memUpdateExpireId,
      name: '记忆过期',
      type: 'node',
      color: '#ff7875',
      x: 1000,
      y: 780,
      select: false,
      locked: false,
      pendant: {
        data: {
          type: 'node',
          detail: {
            id: memUpdateExpireId,
            node: { nodeType: 'flow', title: '记忆过期', reference: '@cn.edu.whu/FLOW_MEM_EXPIRE', id: memUpdateExpireId },
            component: { id: memUpdateExpireId, nodeId: memUpdateExpireId, isCollapse: false, x: 1000, y: 780 },
            fields: [],
            familyId,
            thirdParty: false,
            size: { width: 120, height: 70 },
          },
        },
      },
    },
    {
      id: memUpdateUpdateId,
      name: '记忆更新',
      type: 'node',
      color: '#ff4d4f',
      x: 1000,
      y: 900,
      select: false,
      locked: false,
      pendant: {
        data: {
          type: 'node',
          detail: {
            id: memUpdateUpdateId,
            node: { nodeType: 'flow', title: '记忆更新', reference: '@cn.edu.whu/FLOW_MEM_UPDATE_ROW', id: memUpdateUpdateId },
            component: { id: memUpdateUpdateId, nodeId: memUpdateUpdateId, isCollapse: false, x: 1000, y: 900 },
            fields: [],
            familyId,
            thirdParty: false,
            size: { width: 120, height: 70 },
          },
        },
      },
    },
  ],
  links: [
    // 记忆存储流程链路
    { id: `${memStoreId}_trigger`, name: '触发判断', color: '#ffa940', type: 'route', points: [{ x: 160, y: 135 }, { x: 160, y: 180 }], fromElementId: memStoreId, toElementId: memStoreTriggerId, pendant: { data: { type: 'route', detail: { id: `${memStoreId}_trigger`, route: { source: 'start', target: 'MEM_TRIGGER', condition: 'true' }, link: { id: `${memStoreId}_trigger`, routeId: `${memStoreId}_trigger`, color: '#ffa940', points: [] }, thirdParty: false } } } },
    { id: `${memStoreId}_embed`, name: '写入判断', color: '#ffa940', type: 'route', points: [{ x: 160, y: 250 }, { x: 160, y: 300 }], fromElementId: memStoreTriggerId, toElementId: memStoreEmbedNewId, pendant: { data: { type: 'route', detail: { id: `${memStoreId}_embed`, route: { source: 'MEM_TRIGGER', target: 'MEM_EMBED_NEW', condition: 'shouldWrite==true' }, link: { id: `${memStoreId}_embed`, routeId: `${memStoreId}_embed`, color: '#ffa940', points: [] }, thirdParty: false } } } },
    { id: `${memStoreId}_search`, name: '嵌入完成', color: '#ffa940', type: 'route', points: [{ x: 160, y: 370 }, { x: 160, y: 420 }], fromElementId: memStoreEmbedNewId, toElementId: memStoreSearchId, pendant: { data: { type: 'route', detail: { id: `${memStoreId}_search`, route: { source: 'MEM_EMBED_NEW', target: 'MEM_SEARCH', condition: 'true' }, link: { id: `${memStoreId}_search`, routeId: `${memStoreId}_search`, color: '#ffa940', points: [] }, thirdParty: false } } } },
    { id: `${memStoreId}_score`, name: '搜索完成', color: '#ffa940', type: 'route', points: [{ x: 160, y: 490 }, { x: 160, y: 540 }], fromElementId: memStoreSearchId, toElementId: memStoreScoreId, pendant: { data: { type: 'route', detail: { id: `${memStoreId}_score`, route: { source: 'MEM_SEARCH', target: 'MEM_SCORE', condition: 'true' }, link: { id: `${memStoreId}_score`, routeId: `${memStoreId}_score`, color: '#ffa940', points: [] }, thirdParty: false } } } },
    { id: `${memStoreId}_match`, name: '评分完成', color: '#ffa940', type: 'route', points: [{ x: 160, y: 610 }, { x: 160, y: 660 }], fromElementId: memStoreScoreId, toElementId: memStoreMatchId, pendant: { data: { type: 'route', detail: { id: `${memStoreId}_match`, route: { source: 'MEM_SCORE', target: 'MEM_MATCH', condition: 'true' }, link: { id: `${memStoreId}_match`, routeId: `${memStoreId}_match`, color: '#ffa940', points: [] }, thirdParty: false } } } },
    { id: `${memStoreId}_update`, name: '匹配成功', color: '#52c41a', type: 'route', points: [{ x: 160, y: 695 }, { x: 310, y: 695 }, { x: 310, y: 780 }], fromElementId: memStoreMatchId, toElementId: memStoreUpdateId, pendant: { data: { type: 'route', detail: { id: `${memStoreId}_update`, route: { source: 'MEM_MATCH', target: 'MEM_UPDATE', condition: 'matched==true' }, link: { id: `${memStoreId}_update`, routeId: `${memStoreId}_update`, color: '#52c41a', points: [] }, thirdParty: false } } } },
    { id: `${memStoreId}_build`, name: '匹配失败', color: '#ff4d4f', type: 'route', points: [{ x: 160, y: 695 }, { x: 10, y: 695 }, { x: 10, y: 780 }], fromElementId: memStoreMatchId, toElementId: memStoreBuildId, pendant: { data: { type: 'route', detail: { id: `${memStoreId}_build`, route: { source: 'MEM_MATCH', target: 'MEM_BUILD', condition: 'matched==false' }, link: { id: `${memStoreId}_build`, routeId: `${memStoreId}_build`, color: '#ff4d4f', points: [] }, thirdParty: false } } } },
    // 记忆召回流程链路
    { id: `${memRecallId}_embed`, name: '开始召回', color: '#ffa940', type: 'route', points: [{ x: 560, y: 135 }, { x: 560, y: 180 }], fromElementId: memRecallId, toElementId: memRecallEmbedQueryId, pendant: { data: { type: 'route', detail: { id: `${memRecallId}_embed`, route: { source: 'start', target: 'MEM_EMBED_QUERY', condition: 'true' }, link: { id: `${memRecallId}_embed`, routeId: `${memRecallId}_embed`, color: '#ffa940', points: [] }, thirdParty: false } } } },
    { id: `${memRecallId}_search`, name: '嵌入完成', color: '#ffa940', type: 'route', points: [{ x: 560, y: 250 }, { x: 560, y: 300 }], fromElementId: memRecallEmbedQueryId, toElementId: memRecallSearchId, pendant: { data: { type: 'route', detail: { id: `${memRecallId}_search`, route: { source: 'MEM_EMBED_QUERY', target: 'MEM_SEARCH', condition: 'true' }, link: { id: `${memRecallId}_search`, routeId: `${memRecallId}_search`, color: '#ffa940', points: [] }, thirdParty: false } } } },
    { id: `${memRecallId}_score`, name: '搜索完成', color: '#ffa940', type: 'route', points: [{ x: 560, y: 370 }, { x: 560, y: 420 }], fromElementId: memRecallSearchId, toElementId: memRecallScoreId, pendant: { data: { type: 'route', detail: { id: `${memRecallId}_score`, route: { source: 'MEM_SEARCH', target: 'MEM_SCORE', condition: 'true' }, link: { id: `${memRecallId}_score`, routeId: `${memRecallId}_score`, color: '#ffa940', points: [] }, thirdParty: false } } } },
    { id: `${memRecallId}_select`, name: '评分完成', color: '#ffa940', type: 'route', points: [{ x: 560, y: 490 }, { x: 560, y: 540 }], fromElementId: memRecallScoreId, toElementId: memRecallSelectId, pendant: { data: { type: 'route', detail: { id: `${memRecallId}_select`, route: { source: 'MEM_SCORE', target: 'MEM_SELECT', condition: 'true' }, link: { id: `${memRecallId}_select`, routeId: `${memRecallId}_select`, color: '#ffa940', points: [] }, thirdParty: false } } } },
    // 记忆更新流程链路
    { id: `${memUpdateId}_embed`, name: '开始更新', color: '#ffa940', type: 'route', points: [{ x: 960, y: 135 }, { x: 960, y: 180 }], fromElementId: memUpdateId, toElementId: memUpdateEmbedQueryId, pendant: { data: { type: 'route', detail: { id: `${memUpdateId}_embed`, route: { source: 'start', target: 'MEM_EMBED_QUERY', condition: 'true' }, link: { id: `${memUpdateId}_embed`, routeId: `${memUpdateId}_embed`, color: '#ffa940', points: [] }, thirdParty: false } } } },
    { id: `${memUpdateId}_search`, name: '嵌入完成', color: '#ffa940', type: 'route', points: [{ x: 960, y: 250 }, { x: 960, y: 300 }], fromElementId: memUpdateEmbedQueryId, toElementId: memUpdateSearchId, pendant: { data: { type: 'route', detail: { id: `${memUpdateId}_search`, route: { source: 'MEM_EMBED_QUERY', target: 'MEM_SEARCH', condition: 'true' }, link: { id: `${memUpdateId}_search`, routeId: `${memUpdateId}_search`, color: '#ffa940', points: [] }, thirdParty: false } } } },
    { id: `${memUpdateId}_score`, name: '搜索完成', color: '#ffa940', type: 'route', points: [{ x: 960, y: 370 }, { x: 960, y: 420 }], fromElementId: memUpdateSearchId, toElementId: memUpdateScoreId, pendant: { data: { type: 'route', detail: { id: `${memUpdateId}_score`, route: { source: 'MEM_SEARCH', target: 'MEM_SCORE', condition: 'true' }, link: { id: `${memUpdateId}_score`, routeId: `${memUpdateId}_score`, color: '#ffa940', points: [] }, thirdParty: false } } } },
    { id: `${memUpdateId}_select`, name: '评分完成', color: '#ffa940', type: 'route', points: [{ x: 1000, y: 490 }, { x: 1000, y: 540 }], fromElementId: memUpdateScoreId, toElementId: memUpdateSelectId, pendant: { data: { type: 'route', detail: { id: `${memUpdateId}_select`, route: { source: 'MEM_SCORE', target: 'MEM_SELECT', condition: 'true' }, link: { id: `${memUpdateId}_select`, routeId: `${memUpdateId}_select`, color: '#ffa940', points: [] }, thirdParty: false } } } },
    { id: `${memUpdateId}_end`, name: '未命中结束', color: '#ff4d4f', type: 'route', points: [], fromElementId: memUpdateSelectId, toElementId: memUpdateEndId, pendant: { data: { type: 'route', detail: { id: `${memUpdateId}_end`, route: { source: 'MEM_SELECT', target: 'end', condition: 'hit==false' }, link: { id: `${memUpdateId}_end`, routeId: `${memUpdateId}_end`, color: '#ff4d4f', points: [] }, thirdParty: false } } } },
    { id: `${memUpdateId}_embednew`, name: '命中继续', color: '#52c41a', type: 'route', points: [{ x: 960, y: 610 }, { x: 960, y: 660 }], fromElementId: memUpdateSelectId, toElementId: memUpdateEmbedNewId, pendant: { data: { type: 'route', detail: { id: `${memUpdateId}_embednew`, route: { source: 'MEM_SELECT', target: 'MEM_EMBED_NEW', condition: 'hit==true' }, link: { id: `${memUpdateId}_embednew`, routeId: `${memUpdateId}_embednew`, color: '#52c41a', points: [] }, thirdParty: false } } } },
    { id: `${memUpdateId}_expire`, name: '嵌入新内容', color: '#ffa940', type: 'route', points: [{ x: 960, y: 730 }, { x: 960, y: 780 }], fromElementId: memUpdateEmbedNewId, toElementId: memUpdateExpireId, pendant: { data: { type: 'route', detail: { id: `${memUpdateId}_expire`, route: { source: 'MEM_EMBED_NEW', target: 'MEM_EXPIRE', condition: 'true' }, link: { id: `${memUpdateId}_expire`, routeId: `${memUpdateId}_expire`, color: '#ffa940', points: [] }, thirdParty: false } } } },
    { id: `${memUpdateId}_update`, name: '执行过期', color: '#ffa940', type: 'route', points: [{ x: 960, y: 850 }, { x: 960, y: 900 }], fromElementId: memUpdateExpireId, toElementId: memUpdateUpdateId, pendant: { data: { type: 'route', detail: { id: `${memUpdateId}_update`, route: { source: 'MEM_EXPIRE', target: 'MEM_UPDATE', condition: 'true' }, link: { id: `${memUpdateId}_update`, routeId: `${memUpdateId}_update`, color: '#ffa940', points: [] }, thirdParty: false } } } },
  ],
};
