import type { Payload } from 'payload'

/**
 * Rebuilds the Join Us page as a membership guide in both languages.
 * Wording comes from the WordPress page; fees come from the WordPress
 * registration form (Gravity Forms form 13).
 */
const ctx = () => ({ disableRevalidate: true })
const EMAIL = 'admin@hcalumni.sg'

const content = {
  en: {
    meta: 'Life, ordinary and associate membership of the Hwa Chong Alumni Association: who can join, fees and how to apply.',
    intro:
      'There are three kinds of membership. Life membership is for alumni of the Schools. Ordinary membership is for anyone who studied at the Schools, including current students. Associate membership is for members’ families, school staff and board members, and others approved by the Council.',
    activities: 'Join activities and use the Association’s facilities',
    types: [
      {
        name: 'Life Membership',
        otherName: '永久会员',
        featured: true,
        who: 'Any alumnus or alumna of the Schools.',
        fee: '$120',
        feeNote: '$100 membership fee, $10 registration admin fee and $10 card fee',
        points: [
          ['Vote at general meetings', true],
          ['Stand for election and hold office', true],
        ],
      },
      {
        name: 'Ordinary Membership',
        otherName: '普通会员',
        who: 'Anyone who has studied at the Schools, or is still a student there. Students need written consent from a parent or guardian.',
        fee: 'No fee',
        feeNote: 'Membership card optional, $10',
        points: [
          ['Attend and vote at general meetings', false],
          ['Stand for election and hold office', false],
        ],
      },
      {
        name: 'Associate Membership',
        otherName: '准会员',
        who: 'Singapore citizens and permanent residents aged 18 and above.',
        feeNote: 'Valid for one year, renewed every year',
        eligible: [
          'Spouse, parent or child of a Life Member',
          'Spouse of an Ordinary Member',
          'Non-alumni members of the Board of Directors of Hwa Chong Institution, the Board of Governors and the Board of Hwa Chong International School, and their spouses',
          'Staff of Hwa Chong Institution, Hwa Chong International School and the Hwa Chong Alumni Association',
          'Anyone who has made a significant contribution to Hwa Chong, approved by the Council as a special case',
        ],
        points: [
          ['Attend and vote at general meetings', false],
          ['Stand for election and hold office', false],
        ],
      },
    ],
    consent: {
      text: 'Applicants under 18 need a parent or guardian to fill in the consent form. Email it to us with your application.',
      fileLabel: 'Parental consent form',
    },
    steps: [
      ['Choose your membership', 'Use the guide above to find the type that fits you.'],
      ['Apply', 'Fill in the application form and pay the fee for your membership type.'],
      ['Council approval', 'The Council reviews every application and its decision is final.'],
    ],
    applyLabel: 'Apply for membership',
    emailLabel: 'Email us to apply',
    notes: [
      'All members shall have the right to participate in activities organised by the Association and utilise its facilities and/or such facilities that the Association has access to in the Schools, provided they comply with such rules and regulations (that the Association may prescribe from time to time) and pay such fees as may be prescribed by the Association from time to time (as applicable).',
      'Every application for Life, Ordinary or Associate Membership must be submitted using prescribed application forms. The prescribed fees (if applicable) must be enclosed with each application.',
      'Every application shall be subject to the approval of the Council whose decision shall be final and not subject to any judicial review, in any respect whatsoever.',
    ],
  },
  zh: {
    meta: '华中校友会永久会员、普通会员及准会员的申请资格、费用和申请步骤。',
    intro:
      '本会设有三种会籍：永久会员供母校校友申请；普通会员供曾在母校求学的人士及在籍学生申请；准会员供会员家属、母校教职员及董事，以及经理事会批准的人士申请。',
    activities: '参加本会活动及使用会所设施',
    types: [
      {
        name: '永久会员',
        otherName: 'Life Membership',
        featured: true,
        who: '任何母校的校友。',
        fee: '$120',
        feeNote: '会费$100、注册行政费$10、会员卡$10',
        points: [
          ['在会员大会投票', true],
          ['参加理事会选举及担任职位', true],
        ],
      },
      {
        name: '普通会员',
        otherName: 'Ordinary Membership',
        who: '任何曾在母校求学过的人士，或母校在籍学生（须持有家长或法定监护人的书面同意）。',
        fee: '免会费',
        feeNote: '会员卡（可选）$10',
        points: [
          ['出席会员大会及投票', false],
          ['参加理事会选举及担任职位', false],
        ],
      },
      {
        name: '准会员',
        otherName: 'Associate Membership',
        who: '年满18岁的新加坡公民或永久居民。',
        feeNote: '有效期为一年，期满可申请更新',
        eligible: [
          '永久会员的配偶、父母或子女',
          '普通会员的配偶',
          '华侨中学及华中国际学校的董事部、华侨中学管委会之非校友成员及其配偶',
          '华侨中学、华中国际学校或华中校友会的教职员',
          '任何适当，及对华中有显著贡献的人士，由理事会以特例批准加入会籍',
        ],
        points: [
          ['出席会员大会及投票', false],
          ['参加理事会选举及担任职位', false],
        ],
      },
    ],
    consent: {
      text: '未满18岁的申请人须由家长或监护人填写同意书，并连同申请一起电邮给我们。',
      fileLabel: '家长同意书（英文）',
    },
    steps: [
      ['选择会籍', '根据以上说明，选择适合你的会籍。'],
      ['提交申请', '填写申请表，并缴付所选会籍的费用。'],
      ['理事会批准', '所有申请须经理事会批准，理事会的决定为最终决定。'],
    ],
    applyLabel: '申请入会',
    emailLabel: '电邮申请入会',
    notes: [
      '所有会员都能参加本会组织的活动，及在遵守本会既定的规则和条例，并支付本会规定的费用的大前题下，使用本会会所的设施，及经由母校同意让本会使用的设施。',
      '凡申请加入本会为永久会员、普通会员或准会员者，须填写由理事会规定之适当的申请书。入会申请书须连同本会规定的会费/其它费用（如有）提交。',
      '所有会员入会申请，须经理事会批准，方为有效。理事会的决定是最后决定，且在任何情况下，也不受司法审查。',
    ],
  },
}

export async function seedJoin(payload: Payload, opts: { applyUrl?: string } = {}) {
  const page = (
    await payload.find({ collection: 'pages', where: { slug: { equals: 'join-us' } }, limit: 1, depth: 0, locale: 'en' })
  ).docs[0]
  if (!page) return ['join-us page missing']
  const consentFile = (
    await payload.find({
      collection: 'media',
      where: { filename: { equals: 'Parental-Consent-Letter-for-Ordinary-Membership-Application-template.docx' } },
      limit: 1,
      depth: 0,
    })
  ).docs[0]

  for (const locale of ['en', 'zh'] as const) {
    const c = content[locale]
    await payload.update({
      collection: 'pages',
      id: page.id,
      locale,
      data: {
        meta: { description: c.meta },
        layout: [
          {
            blockType: 'membership',
            intro: c.intro,
            types: c.types.map((m) => ({
              name: m.name,
              otherName: m.otherName,
              featured: Boolean((m as { featured?: boolean }).featured),
              who: m.who,
              eligible: (m as { eligible?: string[] }).eligible?.join('\n'),
              fee: (m as { fee?: string }).fee,
              feeNote: (m as { feeNote?: string }).feeNote,
              points: [[c.activities, true] as const, ...m.points].map(([text, included]) => ({ text, included })),
            })),
            consent: { text: c.consent.text, file: consentFile?.id ?? null, fileLabel: c.consent.fileLabel },
            steps: c.steps.map(([title, text]) => ({ title, text })),
            applyUrl: opts.applyUrl || null,
            applyLabel: c.applyLabel,
            email: EMAIL,
            emailLabel: c.emailLabel,
            notes: c.notes.join('\n\n'),
          },
        ] as never,
        _status: 'published',
      },
      context: ctx(),
    })
  }
  return [`Join Us page updated (consent file ${consentFile ? 'found' : 'missing'})`]
}
