FROM nikolaik/python-nodejs:python3.15-nodejs26

WORKDIR /code
ADD ./requirements.txt /code/requirements.txt
RUN pip install -r requirements.txt

ADD . /code

RUN npm install
RUN node build.js

CMD ["python", "server.py"]