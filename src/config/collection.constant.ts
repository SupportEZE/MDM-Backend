export const COLLECTION_CONST = () => {
  const prefix = 'crm_'
  return {
    CRM_CONTROLS: `${prefix}controls`,
    CRM_USERS: `${prefix}users`,
    CRM_CUSTOMER_TYPES: `${prefix}customers_types`,
    CRM_CUSTOMERS: `${prefix}customers`,
    CRM_CUSTOMER_DRAFT: `${prefix}customers_draft`,
    CRM_CUSTOMER_DOCS: `${prefix}customer_docs`,
    CRM_CUSTOMER_CONTACT_PERSON: `${prefix}customer_contact_person`,
    CRM_DROPDOWNS: `${prefix}dropdowns`,
    CRM_POSTAL_CODE: `${prefix}postal_code`,
    CRM_DROPDOWN_OPTIONS: `${prefix}dropdown_options`,
    CRM_EXTERNAL_API_LOGS: `${prefix}external_api_logs`,
    CRM_INTERNAL_API_LOGS: `${prefix}internal_api_logs`,
    CRM_LOGIN_TYPE: `${prefix}login_types`,
    CRM_ZONE_MASTER: `${prefix}zone_master`,
    CRM_MODULE_LOG: `${prefix}module_logs`,
    CRM_MODULE_TRANSACTION_LOG: `${prefix}module_transaction_logs`,
    CRM_FORM_BUILDER_LOG: `${prefix}form_builder_logs`,
    CRM_LANGUAGE: `${prefix}language`,
    CRM_IP: `${prefix}ip`,
    CRM_IP_LOG: `${prefix}ip_log`,
    CRM_INVITATION: `${prefix}invitations`,
  };
}

