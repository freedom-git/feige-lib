# 5.23.1
- remove the duplicate Swedish language entry
# 5.23.0
- add shared ascending and descending sort direction enum
- add MAD and AOA currency formatting and Angola regional defaults
- make balance settlement currency-aware for large currencies
# 5.22.0
- add Reservation and ReservationDish interfaces for cross-repo reservation feature (ReservationDish.type uses DishType enum; Reservation.status uses ReservationStatusEnum; Reservation.addTime accepts Date | string for BSON/wire compatibility)
# 5.21.0
- add ReservationStatusEnum (WAITING / CANCELLED / COMPLETED) for cross-repo reservation feature
- add UPPER_LIMIT constants: COMMON_HEADCOUNT_MAX, COMMON_CONTACT_NAME_MAX_LENGTH, COMMON_CONTACT_PHONE_MAX_LENGTH, DISH_COUNT_MAX, DISH_NOTE_MAX_LENGTH, RESERVATION_NOTE_MAX_LENGTH
- add AGENTS.md documenting UPPER_LIMIT naming rules (COMMON_ vs domain prefix)
# 5.20.0
- add ADDRESS_DETAIL_MAX_LENGTH constant
# 5.19.0
- add Store.location field for map-location feature
# 4.45.0
- add store auditedNames
# 4.44.0
- add half hour timezone
# 4.43.0
- add Czech language
# 4.42.0
- add STORE_DESCRIPTION_MAX_LENGTH
# 4.41.0
- add currency CZK
# 4.40.0
- add proclamationPopUp

# 4.39.0
- add China Kazakh language kk-Arab-CN

# 4.38.1
- change ug dateFormat to DateFormat.YEAR_MONTH_DAY,

# 4.38.0
- add extendedPrintingLangs and multiLangDirection to store printer interface

# 4.37.0
- add MultiLangDirectionEnum
