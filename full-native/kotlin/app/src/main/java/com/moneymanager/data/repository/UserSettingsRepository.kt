package com.moneymanager.data.repository

import com.moneymanager.data.db.dao.UserSettingsDao
import com.moneymanager.data.entity.UserSettings
import kotlinx.coroutines.flow.Flow

class UserSettingsRepository(private val userSettingsDao: UserSettingsDao) {

    fun observe(): Flow<UserSettings?> = userSettingsDao.observe()

    suspend fun get(): UserSettings? = userSettingsDao.get()

    suspend fun save(settings: UserSettings) = userSettingsDao.upsert(settings)
}
