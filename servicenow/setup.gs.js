/* ProfitPulse — ServiceNow schema + seed
 *
 * HOW TO RUN
 *   1. Navigate: System Definition > Scripts - Background
 *      (URL: /nav_to.do?uri=/sys.scripts.do — search "Scripts - Background"
 *       in the application navigator if you can't find it)
 *   2. Paste this ENTIRE file into the "Run script" text box.
 *   3. "Run this script in:" must be set to "global".
 *   4. Click "Run script". Output appears BELOW the script box — scroll down.
 *
 * IF NOTHING SEEMS TO HAPPEN
 *   - Scroll the page down. Output appears below the form, not inline.
 *   - Check the very first line is "[start] running as <your user>".
 *   - If you see "ERROR not admin" you need an admin role on the user.
 *   - Re-runnable: every operation checks for existence first.
 *
 * WHAT IT CREATES
 *   Tables:   u_pulse_sku, u_pulse_signal, u_pulse_action
 *   Records:  8 SKUs, 5 signals, 3 actions
 */
(function setupProfitPulse() {

  gs.print('[start] running as ' + gs.getUserName() + ' / scope=' + gs.getCurrentScopeName());

  if (!gs.hasRole('admin')) {
    gs.print('[ERROR] current user is not admin — table creation will fail. Grant admin role and retry.');
    return;
  }

  // ---------- Helpers ----------

  function safe(label, fn) {
    try {
      fn();
    } catch (e) {
      gs.print('[ERROR] ' + label + ' — ' + e);
    }
  }

  function tableExists(name) {
    var gr = new GlideRecord('sys_db_object');
    gr.addQuery('name', name);
    gr.query();
    return gr.next();
  }

  function ensureTable(name, label) {
    if (tableExists(name)) {
      gs.print('[table ] exists  ' + name);
      return;
    }
    // Direct insert into sys_db_object — works in any modern instance,
    // no reliance on GlideTableCreator (which has had behavior changes
    // across versions).
    var t = new GlideRecord('sys_db_object');
    t.initialize();
    t.setValue('name', name);
    t.setValue('label', label);
    t.setValue('sys_class_name', 'sys_db_object');
    var sysId = t.insert();
    if (sysId) {
      gs.print('[table ] CREATED ' + name + ' (sys_id=' + sysId + ')');
    } else {
      gs.print('[ERROR ] failed to create table ' + name);
    }
  }

  function fieldExists(table, element) {
    var gr = new GlideRecord('sys_dictionary');
    gr.addQuery('name', table);
    gr.addQuery('element', element);
    gr.query();
    return gr.next();
  }

  function ensureField(table, element, label, type, maxLength) {
    if (!tableExists(table)) {
      gs.print('[ERROR ] cannot create field on missing table: ' + table);
      return;
    }
    if (fieldExists(table, element)) {
      gs.print('[field ] exists  ' + table + '.' + element);
      return;
    }
    var dict = new GlideRecord('sys_dictionary');
    dict.initialize();
    dict.setValue('name', table);
    dict.setValue('element', element);
    dict.setValue('column_label', label);
    dict.setValue('internal_type', type);
    if (maxLength) dict.setValue('max_length', maxLength);
    var sysId = dict.insert();
    if (sysId) {
      gs.print('[field ] CREATED ' + table + '.' + element);
    } else {
      gs.print('[ERROR ] failed to create field ' + table + '.' + element);
    }
  }

  function seedRecord(table, fields, keyField) {
    var keyValue = fields[keyField];
    if (!tableExists(table)) {
      gs.print('[ERROR ] cannot seed into missing table: ' + table);
      return;
    }
    var existing = new GlideRecord(table);
    existing.addQuery(keyField, keyValue);
    existing.query();
    if (existing.next()) {
      gs.print('[record] exists  ' + table + ' / ' + keyValue);
      return;
    }
    var rec = new GlideRecord(table);
    rec.initialize();
    for (var k in fields) {
      if (fields.hasOwnProperty(k)) rec.setValue(k, fields[k]);
    }
    var sysId = rec.insert();
    if (sysId) {
      gs.print('[record] CREATED ' + table + ' / ' + keyValue);
    } else {
      gs.print('[ERROR ] failed to insert ' + table + ' / ' + keyValue);
    }
  }

  // ---------- Schema: u_pulse_sku ----------

  safe('create u_pulse_sku', function () {
    ensureTable('u_pulse_sku', 'Pulse SKU');
    ensureField('u_pulse_sku', 'u_sku_id',            'SKU ID',            'string',  40);
    ensureField('u_pulse_sku', 'u_name',              'Name',              'string',  100);
    ensureField('u_pulse_sku', 'u_category',          'Category',          'string',  60);
    ensureField('u_pulse_sku', 'u_cogs',              'COGS',              'decimal');
    ensureField('u_pulse_sku', 'u_price',             'Price',             'decimal');
    ensureField('u_pulse_sku', 'u_margin',            'Margin %',          'decimal');
    ensureField('u_pulse_sku', 'u_risk_score',        'Risk Score',        'integer');
    ensureField('u_pulse_sku', 'u_primary_commodity', 'Primary Commodity', 'string',  60);
    ensureField('u_pulse_sku', 'u_status',            'Status',            'string',  20);
  });

  // ---------- Schema: u_pulse_signal ----------

  safe('create u_pulse_signal', function () {
    ensureTable('u_pulse_signal', 'Pulse Signal');
    ensureField('u_pulse_signal', 'u_signal_id',      'Signal ID',      'string',  40);
    ensureField('u_pulse_signal', 'u_source',         'Source',         'string',  80);
    ensureField('u_pulse_signal', 'u_type',           'Type',           'string',  20);
    ensureField('u_pulse_signal', 'u_message',        'Message',        'string',  500);
    ensureField('u_pulse_signal', 'u_impact',         'Impact',         'string',  20);
    ensureField('u_pulse_signal', 'u_change_percent', 'Change Percent', 'decimal');
    ensureField('u_pulse_signal', 'u_source_url',     'Source URL',     'url',     1024);
    ensureField('u_pulse_signal', 'u_commodity',      'Commodity',      'string',  60);
  });

  // ---------- Schema: u_pulse_action ----------

  safe('create u_pulse_action', function () {
    ensureTable('u_pulse_action', 'Pulse Action');
    ensureField('u_pulse_action', 'u_action_id',     'Action ID',     'string',  40);
    ensureField('u_pulse_action', 'u_trigger',       'Trigger',       'string',  200);
    ensureField('u_pulse_action', 'u_action',        'Action',        'string',  500);
    ensureField('u_pulse_action', 'u_status',        'Status',        'string',  20);
    ensureField('u_pulse_action', 'u_affected_skus', 'Affected SKUs', 'integer');
  });

  // ---------- Seed: SKUs ----------

  safe('seed SKUs', function () {
    var skus = [
      { u_sku_id: 'SKU-001', u_name: 'Premium Coffee 1lb',     u_category: 'Beverages',     u_cogs: 4.20,  u_price: 12.99, u_margin: 67.7, u_risk_score: 89, u_primary_commodity: 'Coffee',     u_status: 'critical' },
      { u_sku_id: 'SKU-002', u_name: 'Dark Chocolate Bar',     u_category: 'Confectionery', u_cogs: 1.10,  u_price: 3.49,  u_margin: 68.5, u_risk_score: 76, u_primary_commodity: 'Cocoa',      u_status: 'critical' },
      { u_sku_id: 'SKU-003', u_name: 'Whole Wheat Bread',      u_category: 'Bakery',        u_cogs: 0.85,  u_price: 2.99,  u_margin: 71.6, u_risk_score: 45, u_primary_commodity: 'Wheat',      u_status: 'watch'    },
      { u_sku_id: 'SKU-004', u_name: 'Aluminum Soda Can 12pk', u_category: 'Beverages',     u_cogs: 3.20,  u_price: 6.99,  u_margin: 54.2, u_risk_score: 82, u_primary_commodity: 'Aluminum',   u_status: 'critical' },
      { u_sku_id: 'SKU-005', u_name: 'Organic Olive Oil',      u_category: 'Pantry',        u_cogs: 5.40,  u_price: 14.99, u_margin: 64.0, u_risk_score: 38, u_primary_commodity: 'Olive Oil',  u_status: 'watch'    },
      { u_sku_id: 'SKU-006', u_name: 'Cotton T-Shirt',         u_category: 'Apparel',       u_cogs: 3.80,  u_price: 19.99, u_margin: 81.0, u_risk_score: 22, u_primary_commodity: 'Cotton',     u_status: 'safe'     },
      { u_sku_id: 'SKU-007', u_name: 'Steel Cookware Set',     u_category: 'Home',          u_cogs: 28.00, u_price: 79.99, u_margin: 65.0, u_risk_score: 71, u_primary_commodity: 'Steel',      u_status: 'critical' },
      { u_sku_id: 'SKU-008', u_name: 'Sugar 5lb Bag',          u_category: 'Pantry',        u_cogs: 1.80,  u_price: 4.49,  u_margin: 59.9, u_risk_score: 55, u_primary_commodity: 'Sugar',      u_status: 'watch'    }
    ];
    for (var i = 0; i < skus.length; i++) seedRecord('u_pulse_sku', skus[i], 'u_sku_id');
  });

  // ---------- Seed: Signals ----------

  safe('seed signals', function () {
    var signals = [
      { u_signal_id: 'SIG-001', u_source: 'Trading Economics', u_type: 'commodity', u_commodity: 'Copper', u_message: 'Copper price up 8.2% on China demand surge',   u_impact: 'high',   u_change_percent: 8.2  },
      { u_signal_id: 'SIG-002', u_source: 'USITC',             u_type: 'tariff',    u_commodity: 'Steel',  u_message: 'New 15% tariff announced on imported steel',   u_impact: 'high',   u_change_percent: 15   },
      { u_signal_id: 'SIG-003', u_source: 'BLS',               u_type: 'labor',     u_commodity: '',       u_message: 'Manufacturing wages up 3.4% YoY',              u_impact: 'medium', u_change_percent: 3.4  },
      { u_signal_id: 'SIG-004', u_source: 'Trading Economics', u_type: 'commodity', u_commodity: 'Coffee', u_message: 'Coffee futures jumped 6.1% on Brazil drought', u_impact: 'high',   u_change_percent: 6.1  },
      { u_signal_id: 'SIG-005', u_source: 'Brandwatch',        u_type: 'sentiment', u_commodity: '',       u_message: 'Consumer sentiment dipped 2.3% in beverages',  u_impact: 'low',    u_change_percent: -2.3 }
    ];
    for (var i = 0; i < signals.length; i++) seedRecord('u_pulse_signal', signals[i], 'u_signal_id');
  });

  // ---------- Seed: Actions ----------

  safe('seed actions', function () {
    var actions = [
      { u_action_id: 'ACT-001', u_trigger: 'Coffee price spike',         u_action: 'RFQ sent to 4 alternate suppliers',     u_status: 'in-progress', u_affected_skus: 3 },
      { u_action_id: 'ACT-002', u_trigger: 'Steel tariff announced',     u_action: 'Pricing review initiated for cookware', u_status: 'pending',     u_affected_skus: 5 },
      { u_action_id: 'ACT-003', u_trigger: 'Aluminum shortage forecast', u_action: 'Inventory hedge order placed',          u_status: 'completed',   u_affected_skus: 2 }
    ];
    for (var i = 0; i < actions.length; i++) seedRecord('u_pulse_action', actions[i], 'u_action_id');
  });

  gs.print('[done] ProfitPulse setup complete.');
})();
