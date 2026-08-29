import json
import os

# Create complete database structure from Vercel export
db_data = {
  "version": "V7.0-FIRESTORE",
  "exportedAt": "2026-08-29T03:26:43.889Z",
  "branches": [
    {
      "id": "branch-1",
      "createdAt": "2026-08-21T20:24:31.562Z",
      "address": "المقر الرئيسي - قرية النجاح - امام مسجد الشيخ رمضان",
      "code": "NGAH",
      "phone": "01001500686",
      "name": "فرع النجاح",
      "managerName": "د. محمد رمضان بخيت",
      "status": "active",
      "updatedAt": "2026-08-27T22:09:48.573Z"
    },
    {
      "id": "branch-2",
      "createdAt": "2026-08-21T20:24:31.562Z",
      "address": "فرع مركز بدر - امام المراقبة الزراعية",
      "code": "BADR",
      "phone": "01066264312",
      "name": "فرع بدر",
      "managerName": "د. عماد حامد ابو النيل",
      "status": "active",
      "updatedAt": "2026-08-27T22:09:48.825Z"
    }
  ],
  "trainers": [
    {
      "id": "trainer-1787349870400",
      "branchId": "branch-2",
      "contractDate": "2026-08-21",
      "specialty": "تكنولوجيا معلومات",
      "totalEarned": 0,
      "courseIds": ["course-1787347401956"],
      "notes": "",
      "balanceDue": 0,
      "programIds": [],
      "totalPaid": 0,
      "commissionType": "percentage",
      "photoUrl": "",
      "nationalId": "",
      "phone": "01066264312",
      "name": "د. عماد حامد ابو النيل",
      "email": "",
      "status": "active",
      "qualification": "دكتوراه واستشاري - مراجع خبير كبير تدريب دولي معتمد",
      "commissionRate": 50,
      "commissionValue": 50,
      "updatedAt": "2026-08-27T22:09:41.392Z",
      "code": "DR01",
      "prefix": "DR",
      "portalPassword": "DR01DR01",
      "title": "DR"
    },
    {
      "id": "trainer-1787349806643",
      "branchId": "branch-1",
      "contractDate": "2026-08-21",
      "specialty": "ICT",
      "totalEarned": 0,
      "courseIds": ["course-1787347401956"],
      "notes": "",
      "balanceDue": 0,
      "programIds": [],
      "totalPaid": 0,
      "commissionType": "percentage",
      "nationalId": "",
      "phone": "01001500686",
      "name": "د. محمد رمضان بخيت",
      "email": "M_bkeet@yahoo.com",
      "status": "active",
      "photoUrl": "",
      "qualification": "دكتوراه واستشاري - مراجع خبير كبير تدريب دولي معتمد",
      "commissionRate": 50,
      "commissionValue": 50,
      "updatedAt": "2026-08-27T22:09:41.511Z"
    }
  ]
}

print("Base setup done")
