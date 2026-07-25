============Создание Entity профиля и его repository============

Содержание Profile:
-UserId!
-First name! (length = 1-50)
-Last Name! (length = 1-50)
-Date of birth? (validation: age >= 13)
-Country?
-City?
-About me?
-Avatar link?

CreateProfileDTO:
-First name! ^[A-Za-zА-Яа-я]{1,50}$
-Last Name! ^[A-Za-zА-Яа-я]{1,50}$
-New Username? ^[\w-_\d]{6,30}$
-Date of birth? (dd.mm.yyyy)
-Country?
-City?
-About me? (length = 0-200)
-Avatar Photo? (<10MB, JPEG/PNG)


============CRUD профиля============

Создание и обновления профиля это одно и тоже?
Если нет - отдельные методы и проверка существования профиля у этого юзера при его создании
Если да - задумать над созданием сущности при создании User
Обновить username если предоставлен и уникален

Примитивные query, возможно будут находить в repository вместо отдельного QueryRepo

Удаление доступно только для аватарки

============Read конкретного поста============