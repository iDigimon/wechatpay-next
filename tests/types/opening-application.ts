import type {
  APIPromise,
  OpeningApplicationCreateParams,
  OpeningApplicationCreated,
  OpeningBeneficiary,
  OpeningContact,
  OpeningIdentification,
  OpeningSubject,
  PartnerClient,
} from 'wechatpay-next'

declare const partner: PartnerClient
const contact_info = {
  name: '李四',
  mobile: '13800000001',
  contact_type: 'LEGAL',
} satisfies OpeningContact
const agent = {
  name: '示例经办',
  mobile: '+852-12345678',
  contact_type: 'SUPER',
  contact_id_doc_type: 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT',
  contact_id_doc_copy: 'agentPic',
  contact_period_begin: '2022-02-03',
  contact_period_end: '长期',
} satisfies OpeningContact
const identification_info = {
  identification_type: 'IDENTIFICATION_TYPE_IDCARD',
  identification_name: '李四',
  identification_number: '44030019900101001X',
  identification_front_copy: 'front',
  identification_back_copy: 'back',
  identification_valid_date: '["2019-05-06","长期"]',
} satisfies OpeningIdentification
const business_licence_info = {
  licence_number: '91440300MA5F000001',
  licence_copy: 'licencePic',
  merchant_name: '示例有限公司',
  legal_person: '李四',
  company_address: '深圳市示例路1号',
  licence_valid_date: '["2019-05-06","长期"]',
}
const base = {
  business_code: '1900000001_OPEN_001',
  contact_info,
  identification_info: { ...identification_info, identification_address: '深圳市示例路2号' },
  subject_info: { subject_type: 'SUBJECT_TYPE_ENTERPRISE', business_licence_info },
} satisfies OpeningApplicationCreateParams
const { create } = partner.apply4subject.applyment
create(base) satisfies APIPromise<OpeningApplicationCreated>
create({
  ...base,
  channel_id: '1900000099',
  contact_info: agent,
  subject_info: {
    ...base.subject_info,
    is_finance_institution: true,
    finance_institution_info: { finance_type: 'BANK_AGENT', finance_license_pics: ['licence'] },
  },
})
const micro = {
  business_code: '1900000001_OPEN_002',
  contact_info,
  identification_info,
  subject_info: {
    subject_type: 'SUBJECT_TYPE_MICRO',
    assist_prove_info: {
      micro_biz_type: 'MICRO_TYPE_MOBILE',
      store_name: '示例服务点',
      store_address_code: '440305',
      store_address: '无',
      store_header_copy: 'headPic',
      store_indoor_copy: 'insidePic',
    },
  },
} satisfies OpeningApplicationCreateParams
create(micro)
const certificate_info = {
  cert_type: 'CERTIFICATE_TYPE_2389',
  cert_number: '11440300MA5F000002',
  cert_copy: 'certPic',
  merchant_name: '示例单位',
  legal_person: '李四',
  company_address: '深圳市示例路2号',
  cert_valid_date: '["2019-05-06","长期"]',
} as const
const government = {
  subject_type: 'SUBJECT_TYPE_GOVERNMENT',
  certificate_info,
  company_prove_copy: 'letter',
} satisfies OpeningSubject
const letter = {
  id_holder_type: 'SUPER',
  authorize_letter_copy: 'letter',
} satisfies OpeningIdentification
create({ ...base, subject_info: government, identification_info: letter, contact_info: agent })
create({
  ...base,
  subject_info: {
    ...government,
    subject_type: 'SUBJECT_TYPE_INSTITUTIONS_CLONED',
    certificate_info: { ...certificate_info, cert_type: 'CERTIFICATE_TYPE_2388' },
  },
  identification_info,
})
create({
  ...base,
  subject_info: { subject_type: 'SUBJECT_TYPE_OTHERS', certificate_info },
  identification_info,
})
create({
  ...base,
  subject_info: { subject_type: 'SUBJECT_TYPE_INDIVIDUAL', business_licence_info },
  identification_info,
})
// @ts-expect-error 企业须提交居住地址
create({ ...base, identification_info })
// @ts-expect-error 申请单号由微信支付生成
create({ ...base, applyment_id: 1 })
// @ts-expect-error 经办人须提交证件类型、正面照片和有效期
create({ ...base, contact_info: { ...contact_info, contact_type: 'SUPER' } })
// @ts-expect-error 经办人提交身份证须有国徽面照片
create({ ...base, contact_info: { ...agent, contact_id_doc_type: 'IDENTIFICATION_TYPE_IDCARD' } })
// @ts-expect-error 个体工商户不能用说明函代替证件
create({
  ...base,
  subject_info: { subject_type: 'SUBJECT_TYPE_INDIVIDUAL', business_licence_info },
  identification_info: letter,
})

create({
  ...base,
  // @ts-expect-error 政府机关证书类型不符
  subject_info: {
    ...government,
    certificate_info: { ...certificate_info, cert_type: 'CERTIFICATE_TYPE_2388' },
  },
  identification_info,
})

create({
  ...base,
  // @ts-expect-error 事业单位须附单位证明函
  subject_info: {
    subject_type: 'SUBJECT_TYPE_INSTITUTIONS_CLONED',
    certificate_info: { ...certificate_info, cert_type: 'CERTIFICATE_TYPE_2388' },
  },
  identification_info,
})
// @ts-expect-error 政府机关法定代表人限身份证
create({
  ...base,
  subject_info: government,
  identification_info: {
    ...identification_info,
    identification_type: 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT',
  },
})
// @ts-expect-error 小微商户仅限法人联系人
create({ ...micro, contact_info: agent })
// @ts-expect-error 金融机构必须提供许可
create({ ...base, subject_info: { ...base.subject_info, is_finance_institution: true } })
// @ts-expect-error 小微经营材料不能和企业营业执照混填
create({ ...micro, subject_info: { ...micro.subject_info, business_licence_info } })

create({
  ...base,
  subject_info: {
    subject_type: 'SUBJECT_TYPE_ENTERPRISE',
    // @ts-expect-error 营业执照必须用 licence 的接口字段
    business_license_info: business_licence_info,
  },
})
// @ts-expect-error 证件持有人为经办人时必须上传说明函
create({ ...base, subject_info: government, identification_info: { id_holder_type: 'SUPER' } })
declare const beneficiary: OpeningBeneficiary
create({ ...base, ubo_info_list: [beneficiary] })
// @ts-expect-error 仅兼容企业提交已授权的历史受益人材料
create({ ...micro, ubo_info_list: [beneficiary] })
